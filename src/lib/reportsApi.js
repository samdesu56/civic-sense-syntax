import { supabase } from './supabase';

const REPORT_SELECT_COLUMNS =
  'id, category, location, description, image_url, status, created_at, user_id';
const REPORT_PHOTOS_BUCKET = 'report-photos';
const SIGNED_URL_EXPIRY_SECONDS = 3600;

function getPhotoExtension(file) {
  const mimeMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  if (mimeMap[file.type]) {
    return mimeMap[file.type];
  }

  const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
  const rawExt = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  return rawExt === 'jpeg' ? 'jpg' : rawExt;
}

function createUniqueFileId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function resolveSignedPhotoUrls(reports) {
  if (!supabase || !reports?.length) {
    return reports || [];
  }

  const pathsToSign = Array.from(
    new Set(
      reports
        .map((report) => report.image_url)
        .filter((path) => typeof path === 'string' && path.trim().length > 0)
    )
  );

  if (pathsToSign.length === 0) {
    return reports.map((report) => ({ ...report, signedImageUrl: null }));
  }

  const { data, error } = await supabase.storage
    .from(REPORT_PHOTOS_BUCKET)
    .createSignedUrls(pathsToSign, SIGNED_URL_EXPIRY_SECONDS);

  if (error || !Array.isArray(data)) {
    console.warn('[CivicSense] Unable to generate signed photo URLs:', error?.message);
    return reports.map((report) => ({ ...report, signedImageUrl: null }));
  }

  const urlMap = new Map();
  data.forEach((entry, index) => {
    const originalPath = entry?.path || pathsToSign[index];
    if (originalPath && entry?.signedUrl) {
      urlMap.set(originalPath, entry.signedUrl);
    }
  });

  return reports.map((report) => ({
    ...report,
    signedImageUrl: report.image_url ? urlMap.get(report.image_url) ?? null : null,
  }));
}

export async function fetchPublicStats() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase.rpc('get_report_stats');
  if (error) {
    console.error('[CivicSense] get_report_stats RPC failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    throw new Error(error.message || 'Unable to load public report statistics.');
  }

  const row = Array.isArray(data) ? data[0] : data;
  return {
    total: Number(row?.total ?? 0),
    pending: Number(row?.pending ?? 0),
    inProgress: Number(row?.in_progress ?? 0),
    resolved: Number(row?.resolved ?? 0),
  };
}

export async function fetchReports({ userId, isAdminView }) {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  let query = supabase
    .from('reports')
    .select(REPORT_SELECT_COLUMNS)
    .order('created_at', { ascending: false });

  if (!isAdminView && userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('[CivicSense] Fetching reports failed:', {
      isAdminView,
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    throw new Error(error.message || 'Unable to fetch reports from Supabase.');
  }

  return resolveSignedPhotoUrls(data ?? []);
}

export async function createCitizenReport({
  category,
  location,
  description,
  photoFile,
}) {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  // Verify a valid authenticated Supabase session exists immediately before upload/insert.
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    if (import.meta.env.DEV) {
      console.error('[CivicSense] Auth session check failed before submit:', sessionError.message);
    }
    throw new Error(`Authentication check failed: ${sessionError.message}`);
  }

  const activeSession = sessionData?.session;
  const sessionUserId = activeSession?.user?.id;
  if (!activeSession || !sessionUserId) {
    throw new Error('No active authenticated session found. Please sign in with Google again.');
  }

  let imagePath = null;

  if (photoFile) {
    const ext = getPhotoExtension(photoFile);
    imagePath = `${sessionUserId}/${createUniqueFileId()}.${ext}`;

    if (import.meta.env.DEV) {
      console.info('[CivicSense] Uploading photo to private storage bucket...', {
        bucket: REPORT_PHOTOS_BUCKET,
        path: imagePath,
        size: photoFile.size,
        type: photoFile.type,
      });
    }

    const { error: uploadError } = await supabase.storage
      .from(REPORT_PHOTOS_BUCKET)
      .upload(imagePath, photoFile, {
        contentType: photoFile.type || undefined,
        upsert: false,
      });

    if (uploadError) {
      if (import.meta.env.DEV) {
        console.error('[CivicSense] Storage photo upload failed:', {
          message: uploadError.message,
          statusCode: uploadError.statusCode,
        });
      }
      throw new Error(`Photo upload failed: ${uploadError.message}`);
    }
  }

  const insertPayload = {
    category,
    location,
    description,
    image_url: imagePath,
    user_id: sessionUserId,
    status: 'Pending',
  };

  if (import.meta.env.DEV) {
    console.info('[CivicSense] Submitting report to public.reports:', {
      sessionUserId,
      insertPayload,
    });
  }

  const { data, error: insertError } = await supabase
    .from('reports')
    .insert(insertPayload)
    .select(REPORT_SELECT_COLUMNS)
    .single();

  if (insertError) {
    if (import.meta.env.DEV) {
      console.error('[CivicSense] public.reports insert failed:', {
        code: insertError.code,
        message: insertError.message,
        details: insertError.details,
        hint: insertError.hint,
      });
    }
    throw new Error(`Report submission failed: ${insertError.message}`);
  }

  if (import.meta.env.DEV) {
    console.info('[CivicSense] Report inserted successfully:', {
      id: data?.id,
      status: data?.status,
    });
  }

  let signedImageUrl = null;
  if (data?.image_url) {
    const { data: signedData, error: signError } = await supabase.storage
      .from(REPORT_PHOTOS_BUCKET)
      .createSignedUrl(data.image_url, SIGNED_URL_EXPIRY_SECONDS);
    if (signError) {
      console.warn('[CivicSense] Signed URL creation warning:', signError.message);
    }
    signedImageUrl = signedData?.signedUrl ?? null;
  }

  return {
    ...data,
    signedImageUrl,
  };
}

export async function updateReportStatusById(reportId, nextStatus) {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('reports')
    .update({ status: nextStatus })
    .eq('id', reportId)
    .select(REPORT_SELECT_COLUMNS)
    .single();

  if (error) {
    console.error('[CivicSense] Report status update failed:', {
      reportId,
      nextStatus,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    throw new Error(error.message || 'Failed to update report status.');
  }

  return data;
}

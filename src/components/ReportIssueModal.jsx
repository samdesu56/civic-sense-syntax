import { useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  ImagePlus,
  Loader2,
  LogIn,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { ISSUE_CATEGORIES } from '../data/civicData';
import { CATEGORY_ICONS } from '../utils/issueMeta';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

const EMPTY_FORM = {
  category: 'pothole',
  location: '',
  description: '',
  image: null,
};

const SUBMIT_DODGE_GUARD_MS = 260;
const SUBMIT_DODGE_OFFSETS = [
  { x: -120, y: 0 },
  { x: -205, y: -12 },
  { x: -85, y: 8 },
  { x: -165, y: -6 },
];

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ReportIssueModal({
  isOpen,
  session,
  onSignInWithGoogle,
  onClose,
  onSubmitReport,
  onRunawayChase,
  onRequiredFieldsFilled,
}) {
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);
  const locationInputRef = useRef(null);
  const descriptionInputRef = useRef(null);
  const errorAlertRef = useRef(null);
  const lastSubmitDodgeAtRef = useRef(0);
  const hadModalChaseRef = useRef(false);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [photoError, setPhotoError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthPending, setOauthPending] = useState(false);
  const [submitDodgeCount, setSubmitDodgeCount] = useState(0);
  const [submitDodgeOffset, setSubmitDodgeOffset] = useState({ x: 0, y: 0 });

  const areRequiredFieldsFilled =
    formData.location.trim().length > 0 && formData.description.trim().length > 0;

  // Sync React open state with native <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Ensure any submission/validation error alert is scrolled into view inside the dialog
  useEffect(() => {
    if (formError) {
      errorAlertRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [formError]);

  // Progressive fallback for light-dismiss where `closedby="any"` is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (event) => {
      pressedOutside = isOutside(event);
    };
    const handlePointerUp = (event) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const requestDialogClose = () => {
    if (isSubmitting) return;
    dialogRef.current?.close();
  };

  const resetFormState = () => {
    setPhotoError('');
    setFormError('');
    setIsSubmitting(false);
    setOauthPending(false);
    setFormData(EMPTY_FORM);
    setSubmitDodgeCount(0);
    setSubmitDodgeOffset({ x: 0, y: 0 });
    hadModalChaseRef.current = false;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDialogClosed = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    resetFormState();
    onClose();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (formError) setFormError('');

    const nextForm = { ...formData, [name]: value };
    setFormData(nextForm);

    const nowFilled =
      nextForm.location.trim().length > 0 && nextForm.description.trim().length > 0;
    if (nowFilled) {
      if (submitDodgeOffset.x !== 0 || submitDodgeOffset.y !== 0) {
        setSubmitDodgeOffset({ x: 0, y: 0 });
      }
      if (hadModalChaseRef.current) {
        hadModalChaseRef.current = false;
        setSubmitDodgeCount(0);
        onRequiredFieldsFilled?.();
      }
    }
  };

  const handleSubmitPointerEnter = (event) => {
    if (isSubmitting || areRequiredFieldsFilled) return;
    if (event.pointerType === 'touch') return;

    const now = Date.now();
    if (now - lastSubmitDodgeAtRef.current < SUBMIT_DODGE_GUARD_MS) return;
    lastSubmitDodgeAtRef.current = now;

    const nextCount = submitDodgeCount + 1;
    hadModalChaseRef.current = true;
    setSubmitDodgeCount(nextCount);

    const candidate = SUBMIT_DODGE_OFFSETS[(nextCount - 1) % SUBMIT_DODGE_OFFSETS.length];
    const maxShift = Math.min(200, Math.max(70, window.innerWidth * 0.22));
    setSubmitDodgeOffset({
      x: Math.max(-maxShift, candidate.x),
      y: candidate.y,
    });

    onRunawayChase?.({
      attempt: nextCount,
      source: 'modal',
    });
  };

  // Validates JPG/JPEG/PNG/WEBP <= 5 MB and keeps the File + local preview
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const hasValidType =
      ALLOWED_MIME_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);

    if (!hasValidType) {
      setPhotoError('Unsupported file format. Please choose a JPG, JPEG, PNG, or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError('Selected file exceeds the 5 MB limit. Please choose a smaller image.');
      event.target.value = '';
      return;
    }

    setPhotoError('');
    const sizeLabel = formatFileSize(file.size);

    // Store File immediately so fast submission never drops the selected photo
    setFormData((prev) => ({
      ...prev,
      image: {
        file,
        name: file.name,
        sizeLabel,
        previewUrl: null,
      },
    }));

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) =>
          prev.image?.file === file
            ? {
                ...prev,
                image: {
                  ...prev.image,
                  previewUrl: reader.result,
                },
              }
            : prev
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReplacePhoto = () => {
    fileInputRef.current?.click();
  };

  const handleRemovePhoto = () => {
    setPhotoError('');
    setFormData((prev) => ({ ...prev, image: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGoogleSignInClick = async () => {
    setFormError('');
    setOauthPending(true);
    try {
      await onSignInWithGoogle('/');
    } catch (error) {
      console.error('[CivicSense] Citizen Google Sign-In failed:', error?.message);
      setFormError(error?.message || 'Unable to start Google Sign-In.');
      setOauthPending(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedLocation = formData.location.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedLocation) {
      setFormError('Please enter the issue location or street landmark.');
      locationInputRef.current?.focus();
      return;
    }

    if (!trimmedDescription) {
      setFormError('Please enter a description of the issue.');
      descriptionInputRef.current?.focus();
      return;
    }

    if (typeof onSubmitReport !== 'function') {
      console.error('[CivicSense] Missing onSubmitReport handler in ReportIssueModal.');
      setFormError('Submission handler is unavailable. Please reload the page.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    if (import.meta.env.DEV) {
      console.info('[CivicSense] Submitting report from modal...', {
        category: formData.category,
        sessionUserId: session?.user?.id || null,
        hasPhoto: Boolean(formData.image?.file),
      });
    }

    try {
      await onSubmitReport({
        category: formData.category,
        location: trimmedLocation,
        description: trimmedDescription,
        photoFile: formData.image?.file || null,
      });
      setIsSubmitting(false);
      dialogRef.current?.close();
    } catch (error) {
      console.error('[CivicSense] Report submission error:', error?.message || error);
      setFormError(error?.message || 'Unable to submit report. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby={isSubmitting ? 'none' : 'any'}
      onClose={handleDialogClosed}
      aria-labelledby="report-dialog-title"
      className="m-auto w-[min(94vw,38rem)] rounded-md border border-white/15 bg-[#191E27] p-0 text-[#EEF1F5] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div>
          <h1 id="report-dialog-title" className="text-lg font-bold text-[#EEF1F5]">
            Report a Public Infrastructure Issue
          </h1>
          <p className="mt-0.5 text-xs text-[#98A3B3]">
            Submitted reports are saved with an initial Pending status.
          </p>
        </div>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={requestDialogClose}
          aria-label="Close report dialog"
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md text-[#98A3B3] transition-colors hover:bg-[#202936] hover:text-[#EEF1F5] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {!session ? (
        <div className="space-y-5 px-6 py-6">
          <div>
            <h2 className="text-base font-semibold text-[#EEF1F5]">
              Sign in with Google to Submit a Report
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#98A3B3]">
              To prevent spam and link submissions to your account so you can track their status,
              please sign in with Google first.
            </p>
          </div>

          {formError && (
            <div
              ref={errorAlertRef}
              role="alert"
              className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
            >
              {formError}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestDialogClose}
              className="min-h-10 cursor-pointer rounded-md border border-white/15 bg-[#111318] px-4 py-2 text-sm font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={oauthPending}
              onClick={handleGoogleSignInClick}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#4E7DB1] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {oauthPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Redirecting to Google...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign in with Google
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          {/* Category Selection */}
          <fieldset disabled={isSubmitting}>
            <legend className="text-sm font-semibold text-[#EEF1F5]">
              Issue Category <span aria-hidden="true">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ISSUE_CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category.id] || HelpCircle;
                const isSelected = formData.category === category.id;
                const radioId = `category-${category.id}`;

                return (
                  <label
                    key={category.id}
                    htmlFor={radioId}
                    className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-[#4E7DB1] bg-[#202936] text-[#EEF1F5]'
                        : 'border-white/10 bg-[#111318] text-[#98A3B3] hover:border-white/25 hover:text-[#EEF1F5]'
                    }`}
                  >
                    <input
                      id={radioId}
                      type="radio"
                      name="category"
                      value={category.id}
                      checked={isSelected}
                      onChange={handleChange}
                      className="h-4 w-4 accent-[#4E7DB1]"
                    />
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[#74A3D4]' : 'text-[#778395]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{category.title}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Location Input */}
          <div>
            <label htmlFor="issue-location" className="block text-sm font-semibold text-[#EEF1F5]">
              Location / Street Landmark <span aria-hidden="true">*</span>
            </label>
            <input
              ref={locationInputRef}
              id="issue-location"
              name="location"
              type="text"
              required
              autoFocus
              disabled={isSubmitting}
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Station Road, near Municipal Library"
              className="mt-1.5 min-h-11 w-full rounded-md border border-white/15 bg-[#111318] px-3.5 py-2 text-base text-[#EEF1F5] placeholder:text-[#6B7688] disabled:opacity-65 sm:text-sm"
            />
          </div>

          {/* Description Input */}
          <div>
            <label
              htmlFor="issue-description"
              className="block text-sm font-semibold text-[#EEF1F5]"
            >
              Description <span aria-hidden="true">*</span>
            </label>
            <textarea
              ref={descriptionInputRef}
              id="issue-description"
              name="description"
              rows={3}
              required
              disabled={isSubmitting}
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the issue clearly so maintenance teams know what to inspect..."
              className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111318] px-3.5 py-2.5 text-base text-[#EEF1F5] placeholder:text-[#6B7688] disabled:opacity-65 sm:text-sm"
            />
          </div>

          {/* Optional Photograph Input & Preview */}
          <div>
            <label htmlFor="issue-photo" className="block text-sm font-semibold text-[#EEF1F5]">
              Photograph (optional)
            </label>
            <p id="issue-photo-hint" className="mt-0.5 text-xs text-[#98A3B3]">
              JPG, JPEG, PNG, or WEBP up to 5 MB. Uploaded securely to private report storage on
              submit.
            </p>

            {formData.image ? (
              <div className="mt-2.5 overflow-hidden rounded-md border border-white/15 bg-[#111318] p-3">
                {formData.image.previewUrl ? (
                  <img
                    src={formData.image.previewUrl}
                    alt="Preview of selected issue photograph"
                    className="max-h-48 w-full rounded-md border border-white/10 bg-[#191E27] object-cover"
                  />
                ) : (
                  <div className="flex h-24 items-center justify-center rounded-md border border-white/10 bg-[#191E27] text-xs text-[#98A3B3]">
                    Preparing image preview...
                  </div>
                )}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#EEF1F5]">
                      {formData.image.name}
                    </p>
                    <p className="text-[11px] text-[#98A3B3]">{formData.image.sizeLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleReplacePhoto}
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#202936] px-2.5 py-1 text-xs font-medium text-[#EEF1F5] transition-colors hover:border-white/30 disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#74A3D4]" aria-hidden="true" />
                      Replace
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleRemovePhoto}
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#191E27] px-2.5 py-1 text-xs font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#98A3B3]" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label
                htmlFor="issue-photo"
                className="mt-2.5 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-white/20 bg-[#111318] px-4 py-4 text-center transition-colors hover:border-[#4E7DB1] hover:bg-[#202936]/50"
              >
                <ImagePlus className="h-5 w-5 text-[#74A3D4]" aria-hidden="true" />
                <span className="mt-1.5 text-sm font-medium text-[#EEF1F5]">
                  Choose a photograph from your device
                </span>
                <span className="mt-0.5 text-xs text-[#98A3B3]">
                  JPG, JPEG, PNG, WEBP · Max 5 MB
                </span>
              </label>
            )}

            {photoError && (
              <p role="alert" className="mt-2 text-xs font-medium text-amber-300">
                {photoError}
              </p>
            )}

            <input
              ref={fileInputRef}
              id="issue-photo"
              name="photo"
              type="file"
              disabled={isSubmitting}
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              aria-describedby="issue-photo-hint"
              onChange={handlePhotoChange}
              className="sr-only"
            />
          </div>

          {/* Visible Submission / Validation Error Banner right above Action Bar */}
          {formError && (
            <div
              ref={errorAlertRef}
              role="alert"
              className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
            >
              {formError}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={requestDialogClose}
              className="min-h-10 cursor-pointer rounded-md border border-white/15 bg-[#111318] px-4 py-2 text-sm font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              onPointerEnter={handleSubmitPointerEnter}
              style={{
                transform: areRequiredFieldsFilled
                  ? 'translate3d(0px, 0px, 0)'
                  : `translate3d(${submitDodgeOffset.x}px, ${submitDodgeOffset.y}px, 0)`,
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-[#4E7DB1] px-5 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-200 ease-out hover:bg-[#5E8EC2] disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                'Submit Report'
              )}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default ReportIssueModal;

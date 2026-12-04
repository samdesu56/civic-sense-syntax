import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import StatsSection from './components/StatsSection';
import RecentReports from './components/RecentReports';
import HowItWorks from './components/HowItWorks';
import AboutSection from './components/AboutSection';
import Footer from './components/Footer';
import ReportIssueModal from './components/ReportIssueModal';
import OfficerPip from './components/OfficerPip';
import HostileTakeover from './components/HostileTakeover';
import InterviewShowdown from './components/interview/InterviewShowdown';
import AdminAuthGate from './components/admin/AdminAuthGate';
import AdminLayout from './components/admin/AdminLayout';
import AdminOverview from './components/admin/AdminOverview';
import AdminReports from './components/admin/AdminReports';
import AdminReportDetail from './components/admin/AdminReportDetail';
import AdminSettings from './components/admin/AdminSettings';
import { CATEGORY_TITLE_MAP } from './data/civicData';
import { RUNAWAY_SURRENDER_COMMENT } from './data/officerPipComments';
import { PIP_MOOD_STATES } from './utils/interviewMood';
import {
  createCitizenReport,
  fetchPublicStats,
  fetchReports,
  updateReportStatusById,
} from './lib/reportsApi';
import {
  isSupabaseConfigured,
  supabase,
  testSupabaseConnection,
} from './lib/supabase';
import { navigate, usePathname } from './utils/router';

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  resolved: 0,
};

const TAKEOVER_PHASE_CLASSES = [
  'takeover-phase-waiting',
  'takeover-phase-breaking',
  'takeover-phase-captured',
  'takeover-phase-rescuing',
  'takeover-phase-rescued',
];

const TAKEOVER_BREAKING_MS = 5000;
const TAKEOVER_RESCUING_MS = 5000;

function App() {
  const pathname = usePathname();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isInterviewRoute = pathname === '/interview';

  // Supabase Auth session and server-verified admin status.
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [adminCheck, setAdminCheck] = useState({
    userId: null,
    isAdmin: false,
    error: '',
  });
  const [authError, setAuthError] = useState('');

  // Public aggregate stats via get_report_stats() RPC.
  const [publicStats, setPublicStats] = useState(EMPTY_STATS);
  const [statsLoading, setStatsLoading] = useState(isSupabaseConfigured);
  const [statsError, setStatsError] = useState('');

  // Citizen reports (own reports when signed in) and Admin reports (all reports when authorized).
  const [citizenReports, setCitizenReports] = useState([]);
  const [citizenReportsMeta, setCitizenReportsMeta] = useState({
    loadedForUserId: null,
    error: '',
  });
  const [adminReports, setAdminReports] = useState([]);
  const [adminReportsMeta, setAdminReportsMeta] = useState({
    loadedForUserId: null,
    error: '',
  });

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [submissionNotice, setSubmissionNotice] = useState(null);
  const [adminStatusFilter, setAdminStatusFilter] = useState('All');
  const [runawayState, setRunawayState] = useState({ attempts: 0, caught: false });
  const [pipAnnouncement, setPipAnnouncement] = useState(null);
  const [takeoverPhase, setTakeoverPhase] = useState('waiting');
  const [postRescueMood, setPostRescueMood] = useState(null);

  const takeoverStartedRef = useRef(false);
  const rescueStartedRef = useRef(false);
  const takeoverStartTimerRef = useRef(null);
  const takeoverBreakTimerRef = useRef(null);
  const takeoverRescueTimerRef = useRef(null);

  // Schedule the one-time Hostile Takeover (30-60s in production; ?takeoverTest=1 in DEV = ~2s).
  useEffect(() => {
    if (takeoverStartedRef.current) return undefined;

    const isDevTest =
      import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('takeoverTest') === '1';

    const delayMs = isDevTest ? 2000 : 30000 + Math.floor(Math.random() * 30001);

    takeoverStartTimerRef.current = window.setTimeout(() => {
      if (takeoverStartedRef.current) return;
      takeoverStartedRef.current = true;
      setTakeoverPhase('breaking');

      takeoverBreakTimerRef.current = window.setTimeout(() => {
        setTakeoverPhase('captured');
      }, TAKEOVER_BREAKING_MS);
    }, delayMs);

    return () => {
      if (takeoverStartTimerRef.current) {
        window.clearTimeout(takeoverStartTimerRef.current);
        takeoverStartTimerRef.current = null;
      }
      if (takeoverBreakTimerRef.current) {
        window.clearTimeout(takeoverBreakTimerRef.current);
        takeoverBreakTimerRef.current = null;
      }
      if (takeoverRescueTimerRef.current) {
        window.clearTimeout(takeoverRescueTimerRef.current);
        takeoverRescueTimerRef.current = null;
      }
    };
  }, []);

  // Sync takeover phase class onto document.body without touching era-* classes.
  useEffect(() => {
    const body = document.body;
    body.classList.remove(...TAKEOVER_PHASE_CLASSES);
    body.classList.add(`takeover-phase-${takeoverPhase}`);

    return () => {
      body.classList.remove(...TAKEOVER_PHASE_CLASSES);
    };
  }, [takeoverPhase]);

  const handleTriggerRescue = useCallback(() => {
    if (rescueStartedRef.current) return;
    rescueStartedRef.current = true;
    setTakeoverPhase('rescuing');

    takeoverRescueTimerRef.current = window.setTimeout(() => {
      setTakeoverPhase('rescued');
      setPostRescueMood(PIP_MOOD_STATES.HAPPY);
      setPipAnnouncement({
        id: Date.now(),
        text: "YOU DID IT! The city's back in business!",
      });
    }, TAKEOVER_RESCUING_MS);
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    let cancelled = false;
    testSupabaseConnection().then((result) => {
      if (cancelled) return;
      if (result.ok) {
        console.info('[CivicSense] Supabase connection verified.', {
          hasSession: result.hasSession,
        });
      } else {
        console.error('[CivicSense] Supabase connection check failed:', result.error);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Track Supabase Auth session across page reloads and OAuth callbacks.
  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setAuthError(error.message);
        setSession(null);
      } else {
        setSession(data?.session ?? null);
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setAuthError('');
      setSession(nextSession ?? null);
      const [runawayEvent, setRunawayEvent] = useState(null);
      const [formFilledSignal, setFormFilledSignal] = useState(0);
      const [reportSubmittedSignal, setReportSubmittedSignal] = useState(0);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const currentUserId = session?.user?.id ?? null;

  // Verify admin authorization via public.is_admin() whenever the signed-in user changes.
  useEffect(() => {
    if (!supabase || !currentUserId) return;

    let cancelled = false;

    supabase
      .rpc('is_admin')
      .then(({ data, error }) => {
        if (cancelled) return;
        setAdminCheck({
          userId: currentUserId,
          isAdmin: error ? false : Boolean(data),
          error: error ? error.message : '',
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setAdminCheck({
          userId: currentUserId,
          isAdmin: false,
          error: error?.message || 'Unable to verify administrator privileges.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId]);

  const adminCheckLoading = Boolean(
    supabase && currentUserId && adminCheck.userId !== currentUserId
  );
  const isAdmin = Boolean(
    supabase && currentUserId && adminCheck.userId === currentUserId && adminCheck.isAdmin
  );
  const adminCheckError =
    currentUserId && adminCheck.userId === currentUserId ? adminCheck.error : '';

  const refreshPublicStats = useCallback(() => {
    if (!supabase) return Promise.resolve();

    return fetchPublicStats()
      .then((nextStats) => {
        setPublicStats(nextStats);
        setStatsError('');
        setStatsLoading(false);
      })
      .catch((error) => {
        setStatsError(error?.message || 'Unable to load statistics.');
        setStatsLoading(false);
      });
  }, []);

  // Load public aggregate counts via get_report_stats() on mount.
  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;

    fetchPublicStats()
      .then((nextStats) => {
        if (cancelled) return;
        setPublicStats(nextStats);
        setStatsError('');
        setStatsLoading(false);
      })
      .catch((error) => {
        if (cancelled) return;
        setStatsError(error?.message || 'Unable to load statistics.');
        setStatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch signed-in citizen's own reports on the public portal.
  useEffect(() => {
    if (!supabase || !currentUserId || isAdminRoute) return;

    let cancelled = false;

    fetchReports({ userId: currentUserId, isAdminView: false })
      .then((rows) => {
        if (cancelled) return;
        setCitizenReports(rows);
        setCitizenReportsMeta({ loadedForUserId: currentUserId, error: '' });
      })
      .catch((error) => {
        if (cancelled) return;
        setCitizenReportsMeta({
          loadedForUserId: currentUserId,
          error: error?.message || 'Unable to load your submitted reports.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId, isAdminRoute]);

  // Fetch all reports only when on /admin* and server-verified as admin.
  useEffect(() => {
    if (!supabase || !isAdminRoute || !currentUserId || !isAdmin) return;

    let cancelled = false;

    fetchReports({ userId: currentUserId, isAdminView: true })
      .then((rows) => {
        if (cancelled) return;
        setAdminReports(rows);
        setAdminReportsMeta({ loadedForUserId: currentUserId, error: '' });
      })
      .catch((error) => {
        if (cancelled) return;
        setAdminReportsMeta({
          loadedForUserId: currentUserId,
          error: error?.message || 'Unable to load reports from Supabase.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId, isAdmin, isAdminRoute]);

  const handleCitizenGoogleSignIn = async (redirectPath = '/') => {
    if (!supabase) {
      throw new Error('Supabase client is not configured.');
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${redirectPath}`,
      },
    });

    if (error) {
      throw error;
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    setAdminCheck({ userId: null, isAdmin: false, error: '' });
    setCitizenReports([]);
    setCitizenReportsMeta({ loadedForUserId: null, error: '' });
    setAdminReports([]);
    setAdminReportsMeta({ loadedForUserId: null, error: '' });
  };

  const openReportModal = () => setIsReportModalOpen(true);
  const closeReportModal = () => setIsReportModalOpen(false);
  const dismissNotice = () => setSubmissionNotice(null);

  const handleAddReport = async (newReport) => {
    const insertedReport = await createCitizenReport({
      category: newReport.category,
      location: newReport.location,
      description: newReport.description,
      photoFile: newReport.photoFile,
    });

    setCitizenReports((prev) => [insertedReport, ...prev]);
    if (isAdmin) {
      setAdminReports((prev) => [insertedReport, ...prev]);
    }

    await refreshPublicStats();

    setSubmissionNotice({
      title: `Report ${insertedReport.id.slice(0, 8).toUpperCase()} (${CATEGORY_TITLE_MAP[insertedReport.category] || 'Issue'}) submitted.`,
      detail: 'Your report has been saved to CivicSense with status Pending.',
    });
    setReportSubmittedSignal((prev) => prev + 1);
  };

  const handleUpdateReportStatus = async (reportId, nextStatus) => {
    const updatedRow = await updateReportStatusById(reportId, nextStatus);

    const mergeStatus = (list) =>
      list.map((report) =>
        report.id === reportId ? { ...report, status: updatedRow.status } : report
      );

    setAdminReports(mergeStatus);
    setCitizenReports(mergeStatus);
    await refreshPublicStats();
  };

  const handleSelectAdminStatusView = (status) => {
    setAdminStatusFilter(status);
    navigate('/admin/reports');
  };

  const handleRunawayAttempt = (attemptNumber) => {
    const eventId = `${Date.now()}-${Math.random()}`;
    if (attemptNumber >= 4) {
      setPipAnnouncement(RUNAWAY_SURRENDER_COMMENT);
      setRunawayState({ attempts: 4, caught: true });
      setRunawayEvent({
        id: eventId,
        attempt: 4,
        source: 'hero',
        surrendered: true,
      });
      return;
    }

    setRunawayState({ attempts: attemptNumber, caught: false });
    setRunawayEvent({
      id: eventId,
      attempt: attemptNumber,
      source: 'hero',
      surrendered: false,
    });
  };

  const handleModalRunawayChase = ({ attempt, source = 'modal' }) => {
    setRunawayEvent({
      id: `${Date.now()}-${Math.random()}`,
      attempt,
      source,
      surrendered: false,
    });
  };

  const handleRequiredFieldsFilled = () => {
    setFormFilledSignal((prev) => prev + 1);
  };

  const visibleCitizenReports = currentUserId ? citizenReports : [];
  const citizenReportsLoading = Boolean(
    supabase && currentUserId && !isAdminRoute && citizenReportsMeta.loadedForUserId !== currentUserId
  );
  const citizenReportsError =
    currentUserId && citizenReportsMeta.loadedForUserId === currentUserId
      ? citizenReportsMeta.error
      : '';

  const visibleAdminReports = currentUserId && isAdmin ? adminReports : [];
  const adminReportsLoading = Boolean(
    supabase &&
    isAdminRoute &&
    currentUserId &&
    isAdmin &&
    adminReportsMeta.loadedForUserId !== currentUserId
  );
  const adminReportsError =
    currentUserId && adminReportsMeta.loadedForUserId === currentUserId
      ? adminReportsMeta.error
      : '';

  const adminStats = {
    total: visibleAdminReports.length,
    pending: visibleAdminReports.filter((report) => report.status === 'Pending').length,
    inProgress: visibleAdminReports.filter((report) => report.status === 'In Progress').length,
    resolved: visibleAdminReports.filter((report) => report.status === 'Resolved').length,
  };

  // Protected admin routes: /admin, /admin/reports, /admin/reports/:id, /admin/settings
  let activeRouteView;

  if (isInterviewRoute) {
    activeRouteView = <InterviewShowdown onNavigate={navigate} />;
  } else if (isAdminRoute) {
    const checkingAccess = authLoading || adminCheckLoading;

    if (!isSupabaseConfigured || checkingAccess || !session || !isAdmin) {
      activeRouteView = (
        <AdminAuthGate
          isSupabaseConfigured={isSupabaseConfigured}
          isLoading={checkingAccess}
          session={session}
          isAdmin={isAdmin}
          authError={authError || adminCheckError}
          onSignOut={handleSignOut}
          onNavigate={navigate}
        />
      );
    } else {
      let pageTitle = 'Dashboard Overview';
      let adminView = (
        <AdminOverview
          reports={visibleAdminReports}
          stats={adminStats}
          loading={adminReportsLoading}
          error={adminReportsError}
          onNavigate={navigate}
          onSelectStatusView={handleSelectAdminStatusView}
        />
      );

      if (pathname === '/admin/reports') {
        pageTitle = 'Reports Management';
        adminView = (
          <AdminReports
            reports={visibleAdminReports}
            loading={adminReportsLoading}
            error={adminReportsError}
            statusFilter={adminStatusFilter}
            onStatusFilterChange={setAdminStatusFilter}
            onUpdateStatus={handleUpdateReportStatus}
            onNavigate={navigate}
          />
        );
      } else if (pathname.startsWith('/admin/reports/')) {
        const reportId = decodeURIComponent(pathname.slice('/admin/reports/'.length));
        const matchedReport = visibleAdminReports.find((item) => item.id === reportId);
        pageTitle = 'Report Details';
        adminView = (
          <AdminReportDetail
            key={reportId}
            report={matchedReport}
            loading={adminReportsLoading}
            error={adminReportsError}
            onUpdateStatus={handleUpdateReportStatus}
            onNavigate={navigate}
          />
        );
      } else if (pathname === '/admin/settings') {
        pageTitle = 'Portal Settings';
        adminView = <AdminSettings />;
      }

      activeRouteView = (
        <AdminLayout
          pathname={pathname}
          statusFilter={adminStatusFilter}
          stats={adminStats}
          adminEmail={session.user?.email}
          onSignOut={handleSignOut}
          onNavigate={navigate}
          onSelectStatusView={handleSelectAdminStatusView}
          pageTitle={pageTitle}
        >
          {adminView}
        </AdminLayout>
      );
    }
  } else {
    // Citizen Portal (/)
    activeRouteView = (
      <div className="flex min-h-dvh flex-col bg-[#111318] text-[#EEF1F5]">
        <Navbar
          session={session}
          onSignInWithGoogle={handleCitizenGoogleSignIn}
          onSignOut={handleSignOut}
          onReportClick={openReportModal}
          onNavigate={navigate}
        />

        <main id="main-content" className="flex-1">
          <Hero
            onReportClick={openReportModal}
            runawayAttempts={runawayState.attempts}
            runawayCaught={runawayState.caught}
            onRunawayAttempt={handleRunawayAttempt}
          />
          <StatsSection
            stats={publicStats}
            loading={statsLoading}
            error={statsError}
          />
          <RecentReports
            session={session}
            reports={visibleCitizenReports}
            loading={citizenReportsLoading}
            error={citizenReportsError}
            onSignInWithGoogle={handleCitizenGoogleSignIn}
            onReportClick={openReportModal}
            submissionNotice={submissionNotice}
            onDismissNotice={dismissNotice}
          />
          <HowItWorks onReportClick={openReportModal} />
          <AboutSection />
        </main>

        <Footer onReportClick={openReportModal} onNavigate={navigate} />

        <ReportIssueModal
          isOpen={isReportModalOpen}
          session={session}
          onSignInWithGoogle={handleCitizenGoogleSignIn}
          onClose={closeReportModal}
          onSubmitReport={handleAddReport}
          onRunawayChase={handleModalRunawayChase}
          onRequiredFieldsFilled={handleRequiredFieldsFilled}
        />
      </div>
    );
  }

  return (
    <>
      {/* Hidden SVG pixelate filter used exclusively by body.era-1999 mascots */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter id="tm-pixelate-filter" x="0" y="0" width="100%" height="100%">
            <feFlood x="1" y="1" height="1" width="1" />
            <feComposite width="3" height="3" />
            <feTile result="a" />
            <feComposite in="SourceGraphic" in2="a" operator="in" />
            <feMorphology operator="dilate" radius="1" />
          </filter>
        </defs>
      </svg>
      {activeRouteView}
      <HostileTakeover phase={takeoverPhase} onTriggerRescue={handleTriggerRescue} />
      <OfficerPip
        forcedAnnouncement={pipAnnouncement}
        moodState={postRescueMood}
        hidden={takeoverPhase === 'captured' || takeoverPhase === 'rescuing'}
      />
    </>
  );
}

export default App;

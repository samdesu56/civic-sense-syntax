import { useState } from 'react';
import { ArrowLeft, Landmark, Loader2, LogIn, LogOut, ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import EraBanner from '../EraBanner';
import TimeMachineSwitch from '../TimeMachineSwitch';

function AdminAuthGate({
  isSupabaseConfigured,
  isLoading,
  session,
  isAdmin,
  authError,
  onSignOut,
  onNavigate,
}) {
  const [oauthPending, setOauthPending] = useState(false);
  const [signOutPending, setSignOutPending] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleBackHome = (event) => {
    event.preventDefault();
    onNavigate('/');
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) return;

    setLocalError('');
    setOauthPending(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/admin`,
      },
    });

    if (error) {
      setLocalError(error.message);
      setOauthPending(false);
    }
  };

  const handleSignOutClick = async () => {
    setLocalError('');
    setSignOutPending(true);
    try {
      await onSignOut();
    } catch (error) {
      setLocalError(error?.message || 'Failed to sign out. Please try again.');
    } finally {
      setSignOutPending(false);
    }
  };

  const displayedError = localError || authError;

  return (
    <div className="flex min-h-dvh flex-col bg-[#111318] text-[#EEF1F5]">
      <EraBanner />
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="tm-panel w-full max-w-md rounded-md border border-white/10 bg-[#191E27] p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#98A3B3]">
              Time Machine
            </span>
            <TimeMachineSwitch compact />
          </div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#4E7DB1]/50 bg-[#202936] text-[#8AB4E1]">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-[#EEF1F5]">
              Civic<span className="text-[#74A3D4]">Sense</span>
            </span>
            <span className="block text-[11px] font-medium text-[#67B5AE]">
              Administrator Portal
            </span>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-6 space-y-4">
            <h1 className="text-lg font-semibold text-[#EEF1F5]">Supabase Not Configured</h1>
            <p className="text-sm leading-relaxed text-[#98A3B3]">
              Set <code className="text-xs text-[#CBD3DF]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-xs text-[#CBD3DF]">VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code className="text-xs text-[#CBD3DF]">.env.local</code> and restart the dev
              server to enable administrator authentication.
            </p>
            <a
              href="/"
              onClick={handleBackHome}
              className="inline-flex min-h-10 items-center gap-2 rounded-md border border-white/15 bg-[#111318] px-4 py-2 text-sm font-medium text-[#EEF1F5] transition-colors hover:border-white/30"
            >
              <ArrowLeft className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
              Back to Citizen Portal
            </a>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center py-8 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#74A3D4]" aria-hidden="true" />
            <h1 className="mt-4 text-base font-semibold text-[#EEF1F5]">
              Verifying Administrator Access
            </h1>
            <p className="mt-1 text-xs text-[#98A3B3]">
              Checking active session and database permissions...
            </p>
          </div>
        ) : !session ? (
          <div className="mt-6 space-y-5">
            <div>
              <h1 className="text-xl font-semibold text-[#EEF1F5]">Admin Sign In</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#98A3B3]">
                Sign in with an authorized Google account to access CivicSense report management
                and status controls.
              </p>
            </div>

            {displayedError && (
              <div
                role="alert"
                className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
              >
                {displayedError}
              </div>
            )}

            <button
              type="button"
              disabled={oauthPending}
              onClick={handleGoogleSignIn}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#4E7DB1] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2] disabled:cursor-not-allowed disabled:opacity-65"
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

            <div className="border-t border-white/10 pt-4">
              <a
                href="/"
                onClick={handleBackHome}
                className="inline-flex min-h-9 items-center gap-2 text-xs font-medium text-[#98A3B3] transition-colors hover:text-[#EEF1F5]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#74A3D4]" aria-hidden="true" />
                Return to Public Citizen Portal
              </a>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-amber-500/35 bg-amber-500/10 text-amber-200">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-lg font-semibold text-[#EEF1F5]">Access Denied</h1>
                <p className="mt-1 text-sm leading-relaxed text-[#98A3B3]">
                  Your signed-in account (
                  <span className="font-medium text-[#EEF1F5]">
                    {session.user?.email || 'authenticated user'}
                  </span>
                  ) does not have administrator privileges in CivicSense.
                </p>
              </div>
            </div>

            {displayedError && (
              <div
                role="alert"
                className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
              >
                {displayedError}
              </div>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={signOutPending}
                onClick={handleSignOutClick}
                className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-white/15 bg-[#111318] px-4 py-2 text-sm font-medium text-[#EEF1F5] transition-colors hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-65"
              >
                <LogOut className="h-4 w-4 text-[#98A3B3]" aria-hidden="true" />
                {signOutPending ? 'Signing out...' : 'Sign Out'}
              </button>

              <a
                href="/"
                onClick={handleBackHome}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#4E7DB1] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Citizen Portal
              </a>
            </div>
          </div>
        ) : null}
        </div>
      </div>
    </div>
  );
}

export default AdminAuthGate;

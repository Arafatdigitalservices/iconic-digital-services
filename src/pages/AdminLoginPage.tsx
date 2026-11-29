import { useEffect, useState, type FormEvent } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Lock, ShieldCheck } from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

interface AdminLoginPageProps {
  onEmailLoginSuccess: (token: string, email: string, name: string) => void;
  onGoogleLoginSuccess: () => void;
}

export function AdminLoginPage({
  onEmailLoginSuccess,
  onGoogleLoginSuccess,
}: AdminLoginPageProps) {
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  const [name, setName] = useState('Arafat Hossain');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/auth/status');
        if (res.ok && active) {
          const data = await res.json();
          setNeedsSetup(Boolean(data.needsSetup));
        }
      } catch {
        // Ignore transient fetch issues
      } finally {
        if (active) setCheckingStatus(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your administrator email.');
      return;
    }
    if (password.length < (needsSetup ? 8 : 1)) {
      setErrorMsg(
        needsSetup
          ? 'Please choose a password of at least 8 characters.'
          : 'Please enter your password.'
      );
      return;
    }
    if (needsSetup && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/claim' : '/api/admin/auth/login';
      const body = needsSetup
        ? { email: email.trim(), password, name: name.trim() }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Authentication failed.');
      }

      onEmailLoginSuccess(json.token, json.user.email, json.user.name);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleAuthProvider);
      onGoogleLoginSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Google Sign-In failed or was cancelled.');
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1220] text-white">
              {needsSetup ? (
                <ShieldCheck className="h-6 w-6 text-blue-400" aria-hidden="true" />
              ) : (
                <Lock className="h-6 w-6 text-blue-400" aria-hidden="true" />
              )}
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0B1220]">
              {needsSetup ? 'Claim Admin Account' : 'Admin Portal Sign-In'}
            </h1>
            <p className="text-sm text-slate-600">
              {needsSetup
                ? 'Create your primary administrator email and password to lock and access the Iconic Digital Services dashboard.'
                : 'Sign in with your administrator email and password to manage Iconic Digital Services.'}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {checkingStatus ? (
            <div className="space-y-3 py-4">
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Administrator Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arafatahamed10sen@gmail.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={needsSetup ? 'Minimum 8 characters' : 'Enter your password'}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {submitting
                  ? 'Authenticating...'
                  : needsSetup
                  ? 'Create Admin Account & Enter'
                  : 'Sign In to Dashboard'}
              </button>
            </form>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-xs text-slate-400">or</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-slate-50"
          >
            Sign in with Authorized Google Account
          </button>
        </div>
      </div>
    </div>
  );
}

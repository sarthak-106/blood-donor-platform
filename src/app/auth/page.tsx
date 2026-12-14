'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SignIn, SignUp, useUser } from '@clerk/nextjs';
import { Droplet, Heart, ShieldCheck } from 'lucide-react';

const HAS_CLERK_KEY = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function ClerkAuthWidget({
  mode,
  role,
  redirectUrl,
}: {
  mode: 'login' | 'register';
  role: 'donor' | 'recipient';
  redirectUrl: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      const redirect = searchParams.get('redirect');
      if (redirect && redirect.startsWith('/')) {
        router.replace(redirect);
      } else {
        router.replace(role === 'donor' ? '/donor/dashboard' : '/recipient/dashboard');
      }
    }
  }, [isLoaded, isSignedIn, role, router, searchParams]);

  return mode === 'login' ? (
    <SignIn
      routing="hash"
      fallbackRedirectUrl={redirectUrl}
      signUpUrl="/auth?mode=register"
    />
  ) : (
    <SignUp
      routing="hash"
      fallbackRedirectUrl={redirectUrl}
      signInUrl="/auth?mode=login"
    />
  );
}

function AuthContent() {
  const searchParams = useSearchParams();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') === 'donor' ? 'donor' : 'recipient';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'donor' | 'recipient'>(initialRole);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('lifelink_pending_role', role);
    }
  }, [role]);

  const redirectUrl = role === 'donor' ? '/donor/dashboard' : '/recipient/dashboard';

  return (
    <div className="min-h-screen py-10 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <img
            src="/logo.svg"
            alt="LifeLink Logo"
            className="w-14 h-14 rounded-2xl mx-auto shadow-lg shadow-[#530404]/25"
          />
          <h1 className="text-3xl font-black text-[#530404] dark:text-white tracking-tight">
            Life<span className="text-[#BB2B29]">Link</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Verified Blood Donor &amp; Emergency Care Network
          </p>
        </div>

        {/* Role Selector */}
        <div className="bg-[#FFE8E8] dark:bg-slate-900 border border-[#530404]/20 dark:border-slate-800 rounded-3xl p-3 space-y-2">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#530404] dark:text-slate-300 text-center">
            Continue As
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole('donor')}
              className={`py-2.5 px-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                role === 'donor'
                  ? 'bg-[#BB2B29] text-white shadow-md'
                  : 'bg-white/80 dark:bg-slate-800 text-[#530404] dark:text-slate-300 border border-[#530404]/20 dark:border-slate-700'
              }`}
            >
              <Droplet className="w-3.5 h-3.5 fill-current" />
              <span>Blood Donor</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('recipient')}
              className={`py-2.5 px-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                role === 'recipient'
                  ? 'bg-[#BB2B29] text-white shadow-md'
                  : 'bg-white/80 dark:bg-slate-800 text-[#530404] dark:text-slate-300 border border-[#530404]/20 dark:border-slate-700'
              }`}
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>Patient / Recipient</span>
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex p-1 bg-[#FFE8E8] dark:bg-slate-900 border border-[#530404]/20 dark:border-slate-800 rounded-full">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-full text-xs font-extrabold transition ${
              mode === 'login'
                ? 'bg-[#BB2B29] text-white shadow-sm'
                : 'text-[#530404] dark:text-slate-300'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-full text-xs font-extrabold transition ${
              mode === 'register'
                ? 'bg-[#BB2B29] text-white shadow-sm'
                : 'text-[#530404] dark:text-slate-300'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Clerk Auth Widget */}
        <div className="flex justify-center">
          {HAS_CLERK_KEY ? (
            <ClerkAuthWidget mode={mode} role={role} redirectUrl={redirectUrl} />
          ) : (
            <div className="w-full rounded-3xl bg-[#FFE8E8] dark:bg-slate-900 border border-[#530404]/25 dark:border-slate-800 p-6 text-center space-y-2 text-xs text-[#530404] dark:text-slate-300">
              <p className="font-bold text-sm">Authentication Setup Pending</p>
              <p>
                Add <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and <code>CLERK_SECRET_KEY</code> in Vercel Environment Variables and redeploy to activate Clerk Sign-In.
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secured by Clerk Authentication</span>
        </p>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-slate-400">
          Loading authentication...
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}

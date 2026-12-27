import { SignIn } from '@clerk/nextjs';
import { Suspense } from 'react';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 py-10 space-y-6">
      <div className="text-center space-y-2">
        <Link href="/" className="inline-block">
          <img
            src="/logo.svg"
            alt="LifeLink Logo"
            className="w-12 h-12 rounded-2xl mx-auto shadow-lg shadow-[#530404]/25"
          />
        </Link>
        <h1 className="text-2xl font-black text-[#530404] dark:text-white tracking-tight">
          Sign In to Life<span className="text-[#BB2B29]">Link</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Donor Portal — Email Verification &amp; Google Sign-In
        </p>
      </div>
      <Suspense fallback={<div className="text-xs text-slate-400">Loading sign in...</div>}>
        <SignIn
          fallbackRedirectUrl="/donor/dashboard"
          signUpUrl="/auth?mode=register&role=donor"
        />
      </Suspense>
    </div>
  );
}

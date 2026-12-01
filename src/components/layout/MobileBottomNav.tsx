'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Droplet, MapPin, User, Zap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { currentUser } = useAuth();

  const portalHref = !currentUser
    ? '/auth'
    : currentUser.role === 'admin'
    ? '/admin/dashboard'
    : currentUser.role === 'donor'
    ? '/donor/dashboard'
    : '/recipient/dashboard';

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-full bg-gradient-to-r from-[#BB2B29] to-[#8E1B19] text-white shadow-xl shadow-[#530404]/30 border border-[#ECA0A0]/30 px-3 py-2"
    >
      <div className="max-w-md mx-auto grid grid-cols-5 items-center gap-1">
        <Link
          href="/"
          aria-label="Home"
          className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-semibold transition ${
            isActive('/') ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
        </Link>

        <Link
          href="/find-donor"
          aria-label="Find Donors"
          className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-semibold transition ${
            isActive('/find-donor') ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
          }`}
        >
          <Droplet className="w-5 h-5" />
        </Link>

        <Link
          href="/recipient/emergency-sos"
          aria-label="Emergency SOS"
          className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-extrabold transition ${
            isActive('/recipient/emergency-sos')
              ? 'bg-white text-[#BB2B29] shadow-md'
              : 'bg-white/15 text-white hover:bg-white/25'
          }`}
        >
          <Zap className="w-5 h-5 fill-current" />
        </Link>

        <Link
          href="/blood-banks"
          aria-label="Blood Banks"
          className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-semibold transition ${
            isActive('/blood-banks') ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
          }`}
        >
          <MapPin className="w-5 h-5" />
        </Link>

        <Link
          href={portalHref}
          aria-label={currentUser ? 'Portal' : 'Sign In'}
          className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-semibold transition ${
            isActive('/auth') || isActive('/donor') || isActive('/recipient/dashboard') || isActive('/admin')
              ? 'bg-white/20 text-white'
              : 'text-white/80 hover:text-white'
          }`}
        >
          <User className="w-5 h-5" />
        </Link>
      </div>
    </nav>
  );
}

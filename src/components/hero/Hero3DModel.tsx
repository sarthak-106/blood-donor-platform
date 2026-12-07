'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, stagger } from 'animejs';
import { Droplet, Heart, ShieldCheck, Zap, ArrowRight } from 'lucide-react';

export function Hero3DModel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const dropAnim = animate(el.querySelectorAll('.hero-3d-drop'), {
      translateY: [-8, 8],
      scale: [1, 1.04],
      duration: 2400,
      alternate: true,
      loop: true,
      ease: 'inOutSine',
    });

    const orbitAnim = animate(el.querySelectorAll('.hero-3d-orbit'), {
      translateY: [-10, 10],
      rotateZ: [-3, 3],
      duration: 2800,
      delay: stagger(350),
      alternate: true,
      loop: true,
      ease: 'inOutQuad',
    });

    const ringAnim = animate(el.querySelectorAll('.hero-3d-ring'), {
      rotateZ: [0, 360],
      duration: 18000,
      loop: true,
      ease: 'linear',
    });

    return () => {
      dropAnim.pause();
      orbitAnim.pause();
      ringAnim.pause();
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 14).toFixed(2)),
      ry: Number((x * 16).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative rounded-3xl bg-gradient-to-br from-[#530404] via-[#7A1110] to-[#09090c] p-6 sm:p-8 text-white shadow-2xl shadow-[#530404]/30 border border-[#ECA0A0]/25 overflow-hidden"
      style={{ perspective: '1100px' }}
    >
      {/* Ambient background glow */}
      <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[#BB2B29]/35 blur-3xl pointer-events-none" />
      <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-[#ECA0A0]/15 blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
        {/* Left: Copy & Quick CTAs */}
        <div className="md:col-span-6 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#FFE8E8] text-[11px] font-bold backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Interactive 3D LifeLink Network • 28 States</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Real-Time Blood Matching &amp; Live Donor Telemetry
          </h2>

          <p className="text-xs sm:text-sm text-[#FFE8E8]/85 leading-relaxed">
            Move your cursor over the 3D blood core — connect instantly with verified voluntary donors, 24×7 blood banks, and emergency SOS dispatch.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/find-donor"
              className="px-5 py-2.5 rounded-full bg-[#FFE8E8] text-[#530404] hover:bg-white font-extrabold text-xs shadow-lg transition-all flex items-center space-x-1.5 hover:scale-105"
            >
              <Droplet className="w-3.5 h-3.5 text-[#BB2B29] fill-current" />
              <span>Find Donors Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/recipient/emergency-sos"
              className="px-5 py-2.5 rounded-full bg-[#BB2B29] hover:bg-[#9E2220] text-white font-extrabold text-xs border border-[#ECA0A0]/30 shadow-lg transition-all flex items-center space-x-1.5 hover:scale-105"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Emergency SOS</span>
            </Link>
          </div>
        </div>

        {/* Right: Interactive 3D Model Stage */}
        <div className="md:col-span-6 flex items-center justify-center py-4">
          <div
            className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Outer rotating 3D orbital ring */}
            <div
              className="hero-3d-ring absolute inset-2 rounded-full border border-dashed border-[#ECA0A0]/40 pointer-events-none"
              style={{ transform: 'translateZ(15px) rotateX(55deg)' }}
            />
            <div
              className="hero-3d-ring absolute inset-6 rounded-full border border-[#FFE8E8]/25 pointer-events-none"
              style={{ transform: 'translateZ(25px) rotateY(55deg)' }}
            />

            {/* Orbiting 3D Blood Group Spheres */}
            <div
              className="hero-3d-orbit absolute top-3 left-4 px-3 py-1.5 rounded-full bg-[#FFE8E8] text-[#530404] text-xs font-black shadow-xl border border-white/60"
              style={{ transform: 'translateZ(55px)' }}
            >
              O- Universal
            </div>
            <div
              className="hero-3d-orbit absolute bottom-5 left-2 px-3 py-1.5 rounded-full bg-[#BB2B29] text-white text-xs font-black shadow-xl border border-[#ECA0A0]/50"
              style={{ transform: 'translateZ(45px)' }}
            >
              A+ • B+
            </div>
            <div
              className="hero-3d-orbit absolute top-8 right-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-bold shadow-xl border border-white/30 flex items-center gap-1"
              style={{ transform: 'translateZ(60px)' }}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verified</span>
            </div>
            <div
              className="hero-3d-orbit absolute bottom-4 right-5 px-3 py-1.5 rounded-full bg-[#530404]/90 text-[#FFE8E8] text-xs font-bold shadow-xl border border-[#ECA0A0]/30 flex items-center gap-1"
              style={{ transform: 'translateZ(50px)' }}
            >
              <Heart className="w-3 h-3 text-[#EF4444] fill-current" />
              <span>&lt; 9 min SOS</span>
            </div>

            {/* Centerpiece 3D Glossy Crimson Blood Drop */}
            <div
              className="hero-3d-drop relative w-36 h-44 flex items-center justify-center"
              style={{ transform: 'translateZ(75px)' }}
            >
              <svg viewBox="0 0 120 150" className="w-full h-full drop-shadow-[0_24px_35px_rgba(187,43,41,0.65)]">
                <defs>
                  <radialGradient id="drop3d" cx="35%" cy="32%" r="70%">
                    <stop offset="0%" stopColor="#FF7B7B" />
                    <stop offset="35%" stopColor="#BB2B29" />
                    <stop offset="85%" stopColor="#6D0A09" />
                    <stop offset="100%" stopColor="#3B0303" />
                  </radialGradient>
                  <linearGradient id="shine3d" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* 3D Drop Body */}
                <path
                  d="M60 8 C60 8 14 58 14 95 C14 121 34.6 142 60 142 C85.4 142 106 121 106 95 C106 58 60 8 60 8 Z"
                  fill="url(#drop3d)"
                />
                {/* Specular Glass Highlight */}
                <ellipse
                  cx="42"
                  cy="74"
                  rx="11"
                  ry="22"
                  transform="rotate(-18 42 74)"
                  fill="url(#shine3d)"
                />
                {/* Inner ECG Heartbeat Pulse */}
                <path
                  d="M26 96 H43 L50 78 L59 112 L68 88 L74 96 H94"
                  fill="none"
                  stroke="#FFE8E8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

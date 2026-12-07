'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, HelpCircle, Droplet, Shield } from 'lucide-react';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Frequently Asked Questions | LifeLink';
  }, []);

  const faqs = [
    {
      q: 'Who is eligible to donate blood in India?',
      a: 'Healthy adults aged 18–65 years, weighing at least 45 kg, with haemoglobin ≥12.5 g/dL (females) or ≥13.0 g/dL (males), and who have not donated whole blood in the last 3 months (90 days) — as per the National Blood Transfusion Council (NBTC) and Drugs & Cosmetics Act, 1940 guidelines.',
    },
    {
      q: 'How does the Emergency SOS broadcast work?',
      a: 'When an emergency request is created with Critical urgency, our real-time notification engine matches compatible ABO and Rh blood types and pushes instant high-priority alerts to verified nearby donors across Indian cities.',
    },
    {
      q: 'How is donor privacy protected?',
      a: 'Personal mobile numbers and private addresses are never displayed publicly. Contact details are only shared securely upon mutual agreement and request acceptance, in compliance with the IT Act, 2000 and DPDP Act, 2023.',
    },
    {
      q: 'Can an O- donor give to anyone?',
      a: 'Yes, O- (O negative) red blood cells carry no A, B, or Rh surface antigens, making O- the universal red blood cell donor — especially vital in emergency trauma centres across India.',
    },
    {
      q: 'How do donors become "Verified"?',
      a: 'Donors upload NABL-accredited pathology test reports or Aadhaar-linked government-issued ID via their profile dashboard. Platform administrators review the documents before awarding the Verified Donor badge.',
    },
    {
      q: 'Are any fees involved in using the platform?',
      a: 'No. LifeLink is 100% free and voluntary. Buying or selling human blood is strictly illegal under the Drugs & Cosmetics Act, 1940 and is absolutely prohibited on this platform.',
    },
    {
      q: 'Which cities are currently covered?',
      a: 'We currently cover New Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, and Ahmedabad — with plans to expand to Tier-2 cities soon. Contact our helpline (104 / 1910) to request coverage in your area.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#530404] via-[#BB2B29] to-[#530404] p-7 sm:p-10 text-white shadow-xl border border-[#ECA0A0]/25">
        <img
          src="/cta-donor-banner.jpg"
          alt="LifeLink FAQ"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-80 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#530404]/95 via-[#530404]/80 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 text-[#FFE8E8] text-xs font-bold">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Frequently Asked Questions</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">
            Blood Donation &amp; Platform FAQ
          </h1>
          <p className="text-xs sm:text-sm text-[#FFE8E8]/90">Everything you need to know about donating and requesting blood on LifeLink.</p>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;

          return (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm transition"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-medical-red transition"
              >
                <span>{faq.q}</span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SignIn, SignUp, useUser } from '@clerk/nextjs';
import {
  Droplet,
  Heart,
  ShieldCheck,
  Calendar,
  MapPin,
  Hospital,
  Phone,
  User as UserIcon,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Upload,
  FileText,
  X,
} from 'lucide-react';
import { ALL_BLOOD_GROUPS } from '@/lib/compatibility';
import { ALL_INDIA_STATES, getCitiesForState } from '@/lib/indiaLocations';
import { BloodGroup, UrgencyLevel } from '@/lib/types';
import { db } from '@/lib/db';

const HAS_CLERK_KEY = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
const PENDING_PROFILE_KEY = 'lifelink_pending_profile';
const PENDING_ROLE_KEY = 'lifelink_pending_role';
const URGENCY_LEVELS: UrgencyLevel[] = ['Normal', 'Urgent', 'Critical'];

export interface PendingProfile {
  role: 'donor' | 'recipient';
  full_name: string;
  phone: string;
  blood_group: BloodGroup;
  state: string;
  city: string;
  pin_code: string;
  area?: string;
  // Donor-specific
  date_of_birth?: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  availability?: 'Available' | 'Temporarily Unavailable';
  preferred_hospital?: string;
  rare_blood_type?: string;
  // Recipient-specific
  patient_name?: string;
  quantity_units?: number;
  required_date?: string;
  hospital?: string;
  urgency?: UrgencyLevel;
  notes?: string;
  prescription_file_name?: string;
  prescription_file_url?: string;
}

const inputCls = (hasError?: boolean) =>
  `w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-2xl border ${
    hasError
      ? 'border-red-500 ring-1 ring-red-400'
      : 'border-[#530404]/20 dark:border-slate-700'
  } bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#BB2B29]`;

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
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') === 'donor' ? 'donor' : 'recipient';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'donor' | 'recipient'>(initialRole);
  const [step, setStep] = useState<'info' | 'clerk'>('info');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [isRareSelected, setIsRareSelected] = useState(false);
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [area, setArea] = useState('');

  // Donor fields
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Prefer not to say');
  const [availability, setAvailability] = useState<'Available' | 'Temporarily Unavailable'>('Available');
  const [preferredHospital, setPreferredHospital] = useState('');
  const [rareBloodType, setRareBloodType] = useState('');

  // Recipient fields
  const [patientName, setPatientName] = useState('');
  const [quantityUnits, setQuantityUnits] = useState(1);
  const [requiredDate, setRequiredDate] = useState('');
  const [hospital, setHospital] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Urgent');
  const [notes, setNotes] = useState('');
  const [requestFormFileName, setRequestFormFileName] = useState('');
  const [requestFormFileUrl, setRequestFormFileUrl] = useState('');
  const [isDraggingForm, setIsDraggingForm] = useState(false);

  const handleRequestFormFile = (file: File | null) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, request_form: 'File must be smaller than 3 MB.' }));
      return;
    }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setErrors((prev) => ({ ...prev, request_form: 'Upload a PDF, JPG, PNG, or WEBP file.' }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.request_form;
      return next;
    });
    setRequestFormFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRequestFormFileUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const availableCities = state ? getCitiesForState(state) : [];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(PENDING_ROLE_KEY, role);
    }
  }, [role]);

  // Restore saved draft if user comes back
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(PENDING_PROFILE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as PendingProfile;
        if (saved.full_name) setFullName(saved.full_name);
        if (saved.phone) setPhone(saved.phone);
        if (saved.blood_group) setBloodGroup(saved.blood_group);
        if (saved.state) setState(saved.state);
        if (saved.city) setCity(saved.city);
        if (saved.pin_code) setPinCode(saved.pin_code);
        if (saved.area) setArea(saved.area);
        if (saved.date_of_birth) setDob(saved.date_of_birth);
        if (saved.gender) setGender(saved.gender);
        if (saved.availability) setAvailability(saved.availability);
        if (saved.preferred_hospital) setPreferredHospital(saved.preferred_hospital);
        if (saved.rare_blood_type) {
          setRareBloodType(saved.rare_blood_type);
          setIsRareSelected(true);
        }
        if (saved.patient_name) setPatientName(saved.patient_name);
        if (saved.quantity_units) setQuantityUnits(saved.quantity_units);
        if (saved.required_date) setRequiredDate(saved.required_date);
        if (saved.hospital) setHospital(saved.hospital);
        if (saved.urgency) setUrgency(saved.urgency);
        if (saved.notes) setNotes(saved.notes);
      }
    } catch {}
  }, []);

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (role === 'donor' && !fullName.trim()) {
      nextErrors.full_name = 'Full name is required';
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone number';
    }
    if (!state) nextErrors.state = 'Please select your state';
    if (!city.trim()) nextErrors.city = 'Please select or enter your city';
    if (isRareSelected && !rareBloodType.trim()) {
      nextErrors.rare_blood_type = 'Please specify the rare blood type';
    }

    if (role === 'recipient') {
      if (!patientName.trim()) nextErrors.patient_name = 'Patient name is required';
      if (!hospital.trim()) nextErrors.hospital = 'Hospital name is required';
      if (!requiredDate) nextErrors.required_date = 'Required date & time is needed';
      if (!requestFormFileName) {
        nextErrors.request_form = 'Please upload the Blood Request Form (compulsory)';
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload: PendingProfile = {
      role,
      full_name: role === 'recipient' ? patientName.trim() : fullName.trim(),
      phone: phone.trim(),
      blood_group: bloodGroup,
      state,
      city: city.trim(),
      pin_code: pinCode.trim(),
      area: area.trim(),
      rare_blood_type: isRareSelected ? rareBloodType.trim() : undefined,
      ...(role === 'donor'
        ? {
            date_of_birth: dob,
            gender,
            availability,
            preferred_hospital: preferredHospital.trim(),
          }
        : {
            patient_name: patientName.trim(),
            quantity_units: quantityUnits,
            required_date: requiredDate,
            hospital: hospital.trim(),
            urgency,
            notes: notes.trim(),
            prescription_file_name: requestFormFileName || undefined,
            prescription_file_url: requestFormFileUrl || undefined,
          }),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(PENDING_ROLE_KEY, role);
      localStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(payload));
    }

    if (role === 'recipient') {
      const created = db.createBloodRequest({
        requester_id: `guest-recipient-${Date.now()}`,
        requester_name: patientName.trim(),
        requester_phone: phone.trim(),
        requester_role: 'recipient',
        patient_name: patientName.trim(),
        blood_group: bloodGroup,
        quantity_units: quantityUnits,
        required_by: requiredDate
          ? new Date(requiredDate).toISOString()
          : new Date(Date.now() + 86400000).toISOString(),
        hospital: hospital.trim(),
        city: city.trim(),
        area: area.trim() || state,
        pin_code: pinCode.trim(),
        urgency,
        contact_number: phone.trim(),
        notes: [
          notes.trim(),
          isRareSelected && rareBloodType.trim() ? `Rare Blood Type: ${rareBloodType.trim()}` : '',
        ]
          .filter(Boolean)
          .join(' | '),
        prescription_file_name: requestFormFileName || undefined,
        prescription_file_url: requestFormFileUrl || undefined,
        is_emergency_sos: urgency === 'Critical',
      });
      router.push(`/recipient/requests/${created.id}`);
      return;
    }

    setStep('clerk');
  };

  const redirectUrl = role === 'donor' ? '/donor/dashboard' : '/recipient/dashboard';
  const showInfoForm = (role === 'recipient' || mode === 'register') && step === 'info';

  return (
    <div className="min-h-screen py-10 px-4 flex flex-col items-center justify-center">
      <div className={`w-full ${showInfoForm ? 'max-w-2xl' : 'max-w-md'} space-y-6 transition-all`}>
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

        {/* Mode Switcher */}
        <div className="flex p-1 bg-[#FFE8E8] dark:bg-slate-900 border border-[#530404]/20 dark:border-slate-800 rounded-full max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              if (role === 'recipient') setStep('info');
              setErrors({});
            }}
            className={`flex-1 py-2.5 rounded-full text-xs font-extrabold transition ${
              mode === 'login'
                ? 'bg-[#BB2B29] text-white shadow-sm'
                : 'text-[#530404] dark:text-slate-300'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setStep('info');
              setErrors({});
            }}
            className={`flex-1 py-2.5 rounded-full text-xs font-extrabold transition ${
              mode === 'register'
                ? 'bg-[#BB2B29] text-white shadow-sm'
                : 'text-[#530404] dark:text-slate-300'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Role Selector */}
        <div className="bg-[#FFE8E8] dark:bg-slate-900 border border-[#530404]/20 dark:border-slate-800 rounded-3xl p-3 space-y-2 max-w-md mx-auto">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#530404] dark:text-slate-300 text-center">
            Continue As
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setRole('donor');
                setErrors({});
              }}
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
              onClick={() => {
                setRole('recipient');
                setStep('info');
                setErrors({});
              }}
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

        {/* ── STEP 1: FULL DONOR / RECIPIENT INFO BOX ── */}
        {showInfoForm && (
          <form
            onSubmit={handleInfoSubmit}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-[#530404]/20 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-[#530404] dark:text-white">
                  {role === 'donor' ? 'Donor Registration Details' : 'Patient / Recipient Details'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {role === 'donor'
                    ? 'Step 1 of 2 — Fill your donor profile before verifying your email with Clerk.'
                    : 'Fill patient & hospital details and attach the blood request form to submit immediately.'}
                </p>
              </div>
              {role === 'donor' && (
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#FFE8E8] text-[#BB2B29] dark:bg-red-950/60 dark:text-red-300 shrink-0">
                  Step 1 / 2
                </span>
              )}
            </div>

            {/* Common Name (Patient Name for Recipient) & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  {role === 'recipient' ? 'Patient Name *' : 'Full Name *'}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={role === 'recipient' ? patientName : fullName}
                    onChange={(e) =>
                      role === 'recipient' ? setPatientName(e.target.value) : setFullName(e.target.value)
                    }
                    placeholder={role === 'recipient' ? 'e.g. Amit Verma' : 'e.g. Rahul Sharma'}
                    className={`${inputCls(
                      role === 'recipient' ? !!errors.patient_name : !!errors.full_name
                    )} pl-9`}
                  />
                </div>
                {role === 'recipient' && errors.patient_name && (
                  <p className="text-[11px] text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.patient_name}
                  </p>
                )}
                {role === 'donor' && errors.full_name && (
                  <p className="text-[11px] text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.full_name}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`${inputCls(!!errors.phone)} pl-9`}
                  />
                </div>
                {errors.phone && (
                  <p className="text-[11px] text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Blood Group Selector (including Rare Blood Group for both Donor & Recipient) */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                {role === 'donor' ? 'Your Blood Group *' : 'Required Blood Group *'}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {ALL_BLOOD_GROUPS.map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => {
                      setBloodGroup(bg);
                      setIsRareSelected(false);
                    }}
                    className={`py-2 rounded-xl text-xs font-black border transition ${
                      !isRareSelected && bloodGroup === bg
                        ? 'bg-[#BB2B29] text-white border-[#BB2B29] shadow-md scale-105'
                        : 'bg-[#FFF4F4] dark:bg-slate-800 text-[#530404] dark:text-slate-200 border-[#530404]/20 dark:border-slate-700 hover:border-[#BB2B29]'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setIsRareSelected(true)}
                  className={`py-2 px-2 rounded-xl text-xs font-black border transition col-span-1 sm:col-span-2 ${
                    isRareSelected
                      ? 'bg-[#BB2B29] text-white border-[#BB2B29] shadow-md scale-105'
                      : 'bg-[#FFF4F4] dark:bg-slate-800 text-[#BB2B29] dark:text-red-300 border-dashed border-[#BB2B29]/50 hover:border-[#BB2B29]'
                  }`}
                >
                  Rare / Other
                </button>
              </div>
              {isRareSelected && (
                <div className="pt-1 space-y-1">
                  <input
                    type="text"
                    value={rareBloodType}
                    onChange={(e) => setRareBloodType(e.target.value)}
                    placeholder="Specify rare blood group (e.g. Bombay hh, Rh-null, Lutheran b-negative)"
                    className={inputCls(!!errors.rare_blood_type)}
                  />
                  {errors.rare_blood_type && (
                    <p className="text-[11px] text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.rare_blood_type}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Donor-Specific Fields */}
            {role === 'donor' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Date of Birth
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        type="date"
                        max="2008-12-31"
                        min="1955-01-01"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        style={{ colorScheme: 'light dark' }}
                        onClick={(e) => {
                          try {
                            (e.currentTarget as HTMLInputElement).showPicker?.();
                          } catch {}
                        }}
                        className={`${inputCls()} pl-9 cursor-pointer`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as typeof gender)}
                      className={`${inputCls()} cursor-pointer`}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Availability
                    </label>
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value as typeof availability)}
                      className={`${inputCls()} cursor-pointer`}
                    >
                      <option value="Available">Available</option>
                      <option value="Temporarily Unavailable">Temporarily Unavailable</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                    Preferred Hospital (Optional)
                  </label>
                  <div className="relative">
                    <Hospital className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={preferredHospital}
                      onChange={(e) => setPreferredHospital(e.target.value)}
                      placeholder="e.g. AIIMS New Delhi"
                      className={`${inputCls()} pl-9`}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Recipient-Specific Fields */}
            {role === 'recipient' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Quantity (Units) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={quantityUnits}
                      onChange={(e) => setQuantityUnits(Number(e.target.value) || 1)}
                      className={inputCls()}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Required Date &amp; Time *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        type="datetime-local"
                        value={requiredDate}
                        onChange={(e) => setRequiredDate(e.target.value)}
                        style={{ colorScheme: 'light dark' }}
                        onClick={(e) => {
                          try {
                            (e.currentTarget as HTMLInputElement).showPicker?.();
                          } catch {}
                        }}
                        className={`${inputCls(!!errors.required_date)} pl-9 cursor-pointer`}
                      />
                    </div>
                    {errors.required_date && (
                      <p className="text-[11px] text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.required_date}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                      Hospital Name *
                    </label>
                    <div className="relative">
                      <Hospital className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        value={hospital}
                        onChange={(e) => setHospital(e.target.value)}
                        placeholder="e.g. AIIMS Trauma Centre"
                        className={`${inputCls(!!errors.hospital)} pl-9`}
                      />
                    </div>
                    {errors.hospital && (
                      <p className="text-[11px] text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.hospital}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                    Urgency Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {URGENCY_LEVELS.map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUrgency(u)}
                        className={`py-2 rounded-full text-xs font-extrabold border transition ${
                          urgency === u
                            ? 'bg-[#BB2B29] text-white border-[#BB2B29] shadow-sm'
                            : 'bg-[#FFF4F4] dark:bg-slate-800 text-[#530404] dark:text-slate-300 border-[#530404]/20 dark:border-slate-700'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Scheduled surgery, cross-matching requested."
                    className={`${inputCls()} resize-none`}
                  />
                </div>

                {/* Drag & Drop / Upload Blood Request Form (Compulsory) */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                    Upload Blood Request Form *
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingForm(true);
                    }}
                    onDragLeave={() => setIsDraggingForm(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingForm(false);
                      handleRequestFormFile(e.dataTransfer.files?.[0] || null);
                    }}
                    className={`relative rounded-2xl border-2 border-dashed p-5 text-center transition ${
                      errors.request_form
                        ? 'border-red-500 bg-red-50/70 dark:bg-red-950/30'
                        : isDraggingForm
                        ? 'border-[#BB2B29] bg-[#FFE8E8]/80 dark:bg-red-950/30'
                        : 'border-[#530404]/25 dark:border-slate-700 bg-[#FFF4F4]/60 dark:bg-slate-800/50 hover:border-[#BB2B29]'
                    }`}
                  >
                    {requestFormFileName ? (
                      <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-xl p-3 border border-[#530404]/15 dark:border-slate-700">
                        <div className="flex items-center gap-3 min-w-0">
                          {requestFormFileUrl.startsWith('data:image/') ? (
                            <img
                              src={requestFormFileUrl}
                              alt="Blood request form preview"
                              className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-[#FFE8E8] dark:bg-red-950/60 text-[#BB2B29] flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                          )}
                          <div className="text-left min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {requestFormFileName}
                            </p>
                            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              Ready to attach
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRequestFormFileName('');
                            setRequestFormFileUrl('');
                          }}
                          className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                          aria-label="Remove uploaded file"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer flex flex-col items-center gap-2">
                        <div className="w-11 h-11 rounded-2xl bg-[#FFE8E8] dark:bg-red-950/60 text-[#BB2B29] flex items-center justify-center">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-[#530404] dark:text-white">
                            Drag &amp; drop blood request form here, or{' '}
                            <span className="text-[#BB2B29] underline">browse</span>
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Hospital requisition slip / prescription (PDF, JPG, PNG — max 3 MB)
                          </p>
                        </div>
                        <input
                          type="file"
                          accept=".pdf,image/jpeg,image/png,image/webp"
                          onChange={(e) => handleRequestFormFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  {errors.request_form && (
                    <p className="text-[11px] text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.request_form}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Shared State / City / PIN */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  State *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <select
                    value={state}
                    onChange={(e) => {
                      setState(e.target.value);
                      setCity('');
                    }}
                    className={`${inputCls(!!errors.state)} pl-9 cursor-pointer`}
                  >
                    <option value="">Select State</option>
                    {ALL_INDIA_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.state && (
                  <p className="text-[11px] text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.state}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  City *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={!state}
                  className={`${inputCls(!!errors.city)} cursor-pointer disabled:opacity-60`}
                >
                  <option value="">{state ? 'Select City' : 'Select State First'}</option>
                  {availableCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {errors.city && (
                  <p className="text-[11px] text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.city}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  Area / PIN Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 110029"
                  className={inputCls()}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#BB2B29] hover:bg-[#9E2220] text-white font-black text-xs sm:text-sm shadow-lg shadow-[#530404]/25 flex items-center justify-center gap-2 transition"
            >
              <span>
                {role === 'donor'
                  ? 'Continue to Email Verification (Clerk)'
                  : 'Submit Blood Request'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ── REGISTRATION STEP 2 OR SIGN IN: CLERK AUTH ── */}
        {!showInfoForm && (
          <div className="space-y-4">
            {step === 'clerk' && (
              <div className="rounded-2xl bg-[#FFE8E8] dark:bg-slate-900 border border-[#530404]/20 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-[#530404] dark:text-emerald-300 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate font-semibold">
                    {role === 'recipient' ? patientName : fullName} ({isRareSelected && rareBloodType ? rareBloodType : bloodGroup}) • {city}, {state}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('info')}
                  className="shrink-0 inline-flex items-center gap-1 text-[#BB2B29] font-bold hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit Info</span>
                </button>
              </div>
            )}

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
          </div>
        )}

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

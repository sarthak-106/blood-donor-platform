'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BloodRequest, Donor, DonorRequest, RequestStatus } from '@/lib/types';
import { BloodGroupBadge } from '@/components/blood/BloodGroupBadge';
import { AnonymousChatBox } from '@/components/chat/AnonymousChatBox';
import { DonorLiveTrackingMap } from '@/components/tracking/DonorLiveTrackingMap';
import { db } from '@/lib/db';
import { useAuth } from '@/context/AuthContext';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Hospital,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  ArrowLeft,
  Zap,
  Calendar,
  Share2,
  XCircle,
  Activity,
  Heart,
  FileText,
} from 'lucide-react';
import { formatDate, formatDateTime, getUrgencyBadgeStyle, getStatusBadgeStyle } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const requestId = resolvedParams.id;
  const router = useRouter();
  const { currentUser } = useAuth();

  const [request, setRequest] = useState<BloodRequest | null>(null);
  const [donorResponses, setDonorResponses] = useState<DonorRequest[]>([]);
  const [showTrackPopup, setShowTrackPopup] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);

  const refreshData = () => {
    const foundReq = db.getBloodRequestById(requestId);
    if (foundReq) {
      setRequest({ ...foundReq });
      // Get donor responses from state
      const responses = db.getDonorRequestsByDonor(''); // Or filter by blood_request_id
      const reqResponses = (db as any).state?.donorRequests?.filter(
        (dr: DonorRequest) => dr.blood_request_id === requestId
      ) || [];
      setDonorResponses(reqResponses);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 8000);
    return () => clearInterval(interval);
  }, [requestId]);

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Request Not Found</h2>
        <p className="text-xs text-slate-500">The blood request ID does not exist or has expired.</p>
        <Link
          href="/recipient/dashboard"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-medical-red text-white font-bold text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  const urgencyStyle = getUrgencyBadgeStyle(request.urgency);
  const statusStyle = getStatusBadgeStyle(request.status);

  // Stepper timeline stages
  const stages = [
    { label: 'Broadcast Open', status: 'Open' },
    { label: 'Donors Alerted', status: 'Donor Contacted' },
    { label: 'Donor Accepted', status: 'Donor Accepted' },
    { label: 'Transfusion Active', status: 'In Progress' },
    { label: 'Fulfilled', status: 'Fulfilled' },
  ];

  const getStageIndex = (status: RequestStatus) => {
    switch (status) {
      case 'Open':
        return 0;
      case 'Donor Contacted':
        return 1;
      case 'Donor Accepted':
        return 2;
      case 'In Progress':
        return 3;
      case 'Fulfilled':
        return 4;
      default:
        return 0;
    }
  };

  const currentStageIndex = getStageIndex(request.status);

  const acceptedDonorResponse = donorResponses.find((dr) => dr.status === 'Accepted');
  const activeDonor = acceptedDonorResponse ? db.getDonorById(acceptedDonorResponse.donor_id) : null;
  const isDonorAcceptedOrInProgress =
    request.status === 'Donor Accepted' ||
    request.status === 'In Progress' ||
    Boolean(request.accepted_donors_count && request.accepted_donors_count > 0) ||
    Boolean(acceptedDonorResponse);

  useEffect(() => {
    if (isDonorAcceptedOrInProgress && !popupDismissed) {
      setShowTrackPopup(true);
    }
  }, [isDonorAcceptedOrInProgress, popupDismissed]);

  const acceptedDonorName =
    activeDonor?.name || acceptedDonorResponse?.donor_name || 'Verified Donor';
  const acceptedDonorPhone = activeDonor?.phone || '';
  const acceptedDonorEmail = activeDonor?.email || '';
  const acceptedDonorBloodGroup = activeDonor?.blood_group || request.blood_group;
  const acceptedDonorLocation = activeDonor
    ? [activeDonor.area, activeDonor.city].filter(Boolean).join(', ')
    : request.city;
  const acceptedDonorEta = acceptedDonorResponse?.eta || 'On the way';

  const handleUpdateStatus = (newStatus: RequestStatus) => {
    db.updateBloodRequestStatus(request.id, newStatus);
    refreshData();
    if (newStatus === 'Fulfilled') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back link + Live Sync */}
      <div className="flex items-center justify-between">
        <Link
          href="/recipient/dashboard"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-medical-red transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Recipient Hub</span>
        </Link>
        <span className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Sync Active</span>
        </span>
      </div>

      {/* Main Request Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <BloodGroupBadge bloodGroup={request.blood_group} size="lg" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {request.patient_name}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${urgencyStyle.bg}`}>
                {urgencyStyle.label}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusStyle.bg}`}>
                {request.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Request ID: <span className="font-mono">{request.id}</span> • Created {formatDateTime(request.created_at)}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            {request.status !== 'Fulfilled' && request.status !== 'Cancelled' && (
              <button
                onClick={() => handleUpdateStatus('Fulfilled')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark as Fulfilled</span>
              </button>
            )}

            {request.status !== 'Cancelled' && request.status !== 'Fulfilled' && (
              <button
                onClick={() => handleUpdateStatus('Cancelled')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-xs transition"
              >
                Cancel Request
              </button>
            )}
          </div>
        </div>

        {/* Live Stepper Timeline Bar */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-4">
            Live Request Progress Timeline:
          </span>
          <div className="grid grid-cols-5 gap-2 relative">
            {stages.map((stage, idx) => {
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;

              return (
                <div key={stage.label} className="text-center relative">
                  {/* Step Circle */}
                  <div
                    className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-bold mb-2 transition-all ${
                      isPast || isCurrent
                        ? 'bg-medical-red text-white shadow-md shadow-red-500/20'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                    } ${isCurrent ? 'ring-4 ring-red-300 dark:ring-red-900/60 scale-110' : ''}`}
                  >
                    {isPast ? '✓' : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] block leading-tight font-semibold ${
                      isPast || isCurrent
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Request Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 uppercase font-bold text-[10px] block">Hospital Location</span>
            <span className="font-bold text-slate-900 dark:text-white block text-sm">
              {request.hospital}
            </span>
            <span className="text-slate-500 dark:text-slate-400 block">
              {request.hospital_address || request.city}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 uppercase font-bold text-[10px] block">Quantity & Deadline</span>
            <span className="font-bold text-slate-900 dark:text-white block text-sm">
              {request.quantity_units} Unit(s) Needed
            </span>
            <span className="text-slate-500 dark:text-slate-400 block">
              Required by {formatDate(request.required_by)}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 uppercase font-bold text-[10px] block">Emergency Contact</span>
            <span className="font-bold text-slate-900 dark:text-white block text-sm">
              {request.contact_number}
            </span>
            <span className="text-slate-500 dark:text-slate-400 block">
              Requester: {request.requester_name}
            </span>
          </div>
        </div>

        {request.notes && (
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300">
            <span className="font-bold">Medical Case Notes: </span>
            {request.notes}
          </div>
        )}

        {request.prescription_file_name && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-3 min-w-0">
              {request.prescription_file_url ? (
                <img
                  src={request.prescription_file_url}
                  alt="Prescription document"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950 text-medical-red flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <span className="font-bold text-slate-900 dark:text-white block truncate">
                  {request.prescription_file_name}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Attached Hospital Requisition / Doctor Prescription
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full shrink-0">
              Verified Attachment
            </span>
          </div>
        )}
      </div>

      {/* Matched Donors & Responses Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <User className="w-4 h-4 text-medical-red" />
              <span>Matched Voluntary Donors & Responses</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {request.accepted_donors_count || 0} accepted • {request.matched_donors_count || 0} compatible alerted
            </p>
          </div>
        </div>

        {/* Accepted Donor Personal Info & Track Action */}
        {isDonorAcceptedOrInProgress ? (
          <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black shrink-0">
                {acceptedDonorName.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {acceptedDonorName}
                  </span>
                  <BloodGroupBadge bloodGroup={acceptedDonorBloodGroup} size="sm" />
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold">
                    ACCEPTED REQUEST
                  </span>
                </div>
                <span className="text-xs text-slate-600 dark:text-slate-300 block">
                  Location: {acceptedDonorLocation} • ETA: {acceptedDonorEta}
                </span>
                {acceptedDonorEmail && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                    Email: {acceptedDonorEmail}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPopupDismissed(false);
                  setShowTrackPopup(true);
                }}
                className="px-4 py-2 rounded-full bg-[#BB2B29] hover:bg-[#9E2220] text-white font-bold text-xs shadow transition flex items-center space-x-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Track the Donor</span>
              </button>
              {acceptedDonorPhone && (
                <a
                  href={`tel:${acceptedDonorPhone}`}
                  className="px-4 py-2 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold text-xs shadow transition flex items-center justify-center space-x-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {acceptedDonorPhone}</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
            Waiting for a matching voluntary donor to accept this request. Once accepted, you will get a <strong>&ldquo;Track the Donor&rdquo;</strong> popup with their live Google Maps location and contact details.
          </div>
        )}
      </div>

      {/* Automatic "Track the Donor" Popup Modal */}
      {isDonorAcceptedOrInProgress && showTrackPopup && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-[#BB2B29]/40 shadow-2xl space-y-5 animate-fadeIn">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FFE8E8] dark:bg-red-950/60 text-[#BB2B29] flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Donor Accepted Your Request
                  </span>
                  <h3 className="text-lg font-black text-[#530404] dark:text-white">
                    Track the Donor
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowTrackPopup(false);
                  setPopupDismissed(true);
                }}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                aria-label="Close popup"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Donor Personal Information */}
            <div className="p-4 rounded-2xl bg-[#FFF4F4] dark:bg-slate-800/70 border border-[#530404]/15 dark:border-slate-700 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#530404] dark:text-white">
                  {acceptedDonorName}
                </span>
                <BloodGroupBadge bloodGroup={acceptedDonorBloodGroup} size="sm" />
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Location:</strong> {acceptedDonorLocation}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                <strong>ETA:</strong> {acceptedDonorEta}
              </p>
              {acceptedDonorPhone && (
                <p className="text-slate-600 dark:text-slate-300">
                  <strong>Phone:</strong> {acceptedDonorPhone}
                </p>
              )}
              {acceptedDonorEmail && (
                <p className="text-slate-600 dark:text-slate-300">
                  <strong>Email:</strong> {acceptedDonorEmail}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowTrackPopup(false);
                  setPopupDismissed(true);
                  document
                    .getElementById('live-donor-tracking-map')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="flex-1 py-3 px-4 rounded-full bg-[#BB2B29] hover:bg-[#9E2220] text-white font-black text-xs shadow-lg transition flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-4 h-4" />
                <span>View Live Location</span>
              </button>
              {acceptedDonorPhone && (
                <a
                  href={`tel:${acceptedDonorPhone}`}
                  className="py-3 px-4 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Donor Transit Tracking Map (Powered by Google Maps Platform) */}
      {isDonorAcceptedOrInProgress && (
        <div id="live-donor-tracking-map">
          <DonorLiveTrackingMap
            requestId={request.id}
            donorName={acceptedDonorName}
            donorBloodGroup={acceptedDonorBloodGroup}
            donorPhone={acceptedDonorPhone || 'Not provided'}
            hospitalName={request.hospital}
            hospitalCity={request.city}
            initialEta={acceptedDonorEta}
          />
        </div>
      )}

      {/* Anonymous Coordination Chat Box */}
      <AnonymousChatBox
        requestId={request.id}
        patientName={request.patient_name}
        hospitalName={request.hospital}
      />
    </div>
  );
}

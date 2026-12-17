'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  MapPin,
  Clock,
  Eye,
  FileText,
  Search,
  Filter,
  ArrowRight,
  Zap,
  ShieldCheck,
  Building2,
  ChevronRight,
  X,
} from 'lucide-react';

interface ApplicationItem {
  id: string;
  contestantCode: string;
  fullName: string;
  phone: string;
  district: string;
  category: string;
  signatureDish: string;
  experienceYears: number;
  status: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED' | 'NEEDS_CORRECTION';
  submittedAt: string;
}

export default function DistrictCoordinatorPortal() {
  const [applications, setApplications] = useState<ApplicationItem[]>([
    {
      id: 'app-01',
      contestantCode: 'THZ-2026-TVL-00001',
      fullName: 'Senthil Kumar',
      phone: '+91 98765 43210',
      district: 'Tirunelveli',
      category: 'Culinary Arts & Cooking',
      signatureDish: 'Tirunelveli Halwa & Mutton Sukka',
      experienceYears: 8,
      status: 'APPROVED',
      submittedAt: 'Feb 01, 2026',
    },
    {
      id: 'app-02',
      contestantCode: 'THZ-2026-TVL-00002',
      fullName: 'Ananya Ramesh',
      phone: '+91 98450 11223',
      district: 'Tirunelveli',
      category: 'Culinary Arts & Cooking',
      signatureDish: 'Karisal Kootu & Thinai Pongal',
      experienceYears: 4,
      status: 'PENDING_VERIFICATION',
      submittedAt: 'Feb 02, 2026',
    },
    {
      id: 'app-03',
      contestantCode: 'THZ-2026-TVL-00003',
      fullName: 'M. Balakrishnan',
      phone: '+91 97890 33445',
      district: 'Tirunelveli',
      category: 'Culinary Arts & Cooking',
      signatureDish: 'Nellai Nattu Kozhi Curry',
      experienceYears: 12,
      status: 'PENDING_VERIFICATION',
      submittedAt: 'Feb 03, 2026',
    },
  ]);

  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleApprove = (id: string) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: 'APPROVED' } : app))
    );
    if (selectedApp?.id === id) {
      setSelectedApp((prev) => (prev ? { ...prev, status: 'APPROVED' } : null));
    }
  };

  const handleReject = () => {
    if (!selectedApp || !rejectReason) return;
    setApplications((prev) =>
      prev.map((app) => (app.id === selectedApp.id ? { ...app, status: 'REJECTED' } : app))
    );
    setShowRejectModal(false);
    setRejectReason('');
    setSelectedApp(null);
  };

  const filteredApps = applications.filter((app) =>
    app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.contestantCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.signatureDish.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCount = applications.filter((a) => a.status === 'PENDING_VERIFICATION').length;
  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;

  return (
    <>
      <Navbar />

      <main className="flex-1 py-6 sm:py-10 px-3 sm:px-6 md:px-8 lg:px-12 xl:px-16 w-full max-w-full space-y-6 sm:space-y-8 font-sans">
        
        {/* Portal Header (Royal Velvet & Gold) */}
        <div className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#292929] via-[#292929] to-[#292929] text-white shadow-xl border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-300 bg-amber-950/80 px-2.5 sm:px-3 py-1 rounded-full border border-amber-400/40 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              OPERATIONS PORTAL • TIRUNELVELI DISTRICT (TVL)
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-black tracking-tight text-white">
              District Coordinator Operations
            </h1>
            <p className="text-xs sm:text-sm text-gray-300">
              Review applicant residency proofs, verify culinary category eligibility, and assign audition call times.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 relative z-10 w-full sm:w-auto">
            <Link
              href="/operations/control-room"
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-500 to-yellow-500 text-amber-950 shadow-sm flex items-center justify-center gap-1.5 transition-all hover:brightness-105"
            >
              <Zap className="w-4 h-4" /> Live Arena Control Room
            </Link>
            <Link
              href="/operations/check-in"
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-amber-950 flex items-center justify-center gap-1.5 transition-all bg-black/40"
            >
              Gate QR Scanner
            </Link>
          </div>
        </div>

        {/* KPI Strip (2x2 on Mobile, 4-col on Tablet & Desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Assigned District
            </span>
            <div className="text-base sm:text-xl font-heading font-black text-gray-900">
              Tirunelveli (TVL)
            </div>
            <span className="text-[10px] sm:text-xs text-amber-800 font-semibold block">South Zone Hub</span>
          </div>

          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Pending Review
            </span>
            <div className="text-xl sm:text-2xl font-heading font-black text-[#292929]">
              {pendingCount} Applications
            </div>
            <span className="text-[10px] sm:text-xs text-amber-800 font-semibold block">Action Required</span>
          </div>

          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Approved Contestants
            </span>
            <div className="text-xl sm:text-2xl font-heading font-black text-emerald-700">
              {approvedCount} Verified
            </div>
            <span className="text-[10px] sm:text-xs text-emerald-800 font-semibold block">QR Passes Active</span>
          </div>

          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Audition Venue
            </span>
            <div className="text-xs sm:text-sm font-heading font-bold text-gray-900 truncate">
              Nellai Grand Convention
            </div>
            <span className="text-[10px] sm:text-xs text-gray-500 block">Capacity: 300</span>
          </div>
        </div>

        {/* Verification Queue (Responsive Table on Tablet/Desktop, Touch Cards on Mobile) */}
        <div className="bg-white rounded-3xl shadow-md border border-amber-200/80 overflow-hidden space-y-4 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200/60 pb-4">
            <div>
              <h3 className="font-heading font-black text-gray-900 text-lg sm:text-xl">
                Contestant Applications Queue
              </h3>
              <p className="text-xs text-gray-500 font-sans">
                Review and approve local participants for the February 20 audition round.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-amber-700 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search candidates or dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-[#292929] outline-none bg-amber-50/20"
              />
            </div>
          </div>

          {/* DESKTOP & TABLET VIEW: Responsive Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-amber-50/60 text-gray-600 uppercase text-[10px] sm:text-xs border-b border-amber-200/80">
                <tr>
                  <th className="px-4 py-3 font-heading font-bold">Contestant ID</th>
                  <th className="px-4 py-3 font-heading font-bold">Name &amp; Mobile</th>
                  <th className="px-4 py-3 font-heading font-bold">Signature Dish</th>
                  <th className="px-4 py-3 font-heading font-bold">Experience</th>
                  <th className="px-4 py-3 font-heading font-bold">Status</th>
                  <th className="px-4 py-3 font-heading font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono font-bold text-[#292929]">{app.contestantCode}</td>
                    <td className="px-4 py-3.5">
                      <div>
                        <strong className="font-heading block text-gray-900">{app.fullName}</strong>
                        <span className="text-[11px] font-mono text-gray-400">{app.phone}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 font-sans">{app.signatureDish}</td>
                    <td className="px-4 py-3.5 text-gray-500 font-sans">{app.experienceYears} Years</td>
                    <td className="px-4 py-3.5">
                      {app.status === 'APPROVED' && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-300">
                          APPROVED
                        </span>
                      )}
                      {app.status === 'PENDING_VERIFICATION' && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300">
                          PENDING
                        </span>
                      )}
                      {app.status === 'REJECTED' && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-rose-900 bg-rose-100 border border-rose-300">
                          REJECTED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {app.status === 'PENDING_VERIFICATION' && (
                          <>
                            <button
                              onClick={() => handleApprove(app.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs active:scale-95 transition-all cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setSelectedApp(app);
                                setShowRejectModal(true);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-2xs active:scale-95 transition-all cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-amber-100/60 transition-colors cursor-pointer"
                          title="Inspect Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE VIEW (< md): Card Stacks for Ergonomic Finger Tapping */}
          <div className="md:hidden space-y-3.5">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-2xl border border-amber-200/80 bg-white shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-[#292929] bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                    {app.contestantCode}
                  </span>
                  {app.status === 'APPROVED' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-300">
                      APPROVED
                    </span>
                  )}
                  {app.status === 'PENDING_VERIFICATION' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-amber-900 bg-amber-100 border border-amber-300">
                      PENDING
                    </span>
                  )}
                  {app.status === 'REJECTED' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-rose-900 bg-rose-100 border border-rose-300">
                      REJECTED
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="font-heading font-bold text-gray-900 text-sm">{app.fullName}</h4>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">{app.phone}</p>
                  <p className="text-xs text-gray-700 font-sans mt-1">
                    <strong>Dish:</strong> {app.signatureDish} ({app.experienceYears} yrs exp)
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                  {app.status === 'PENDING_VERIFICATION' && (
                    <>
                      <button
                        onClick={() => handleApprove(app.id)}
                        className="flex-1 min-h-[40px] py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs active:scale-95 transition-all cursor-pointer"
                      >
                        Approve Pass
                      </button>
                      <button
                        onClick={() => {
                          setSelectedApp(app);
                          setShowRejectModal(true);
                        }}
                        className="flex-1 min-h-[40px] py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-2xs active:scale-95 transition-all cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setSelectedApp(app)}
                    className="min-h-[40px] px-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-amber-50 flex items-center justify-center text-xs font-semibold"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal: Reject with mandatory reason */}
        {showRejectModal && selectedApp && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-amber-300">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-lg font-heading font-black text-gray-900">
                  Reject Contestant Application
                </h3>
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-gray-600 font-sans">
                You are rejecting <strong>{selectedApp.fullName}</strong> ({selectedApp.contestantCode}).
                A mandatory justification reason is required for governance audit logs and contestant notification.
              </p>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Reason for Rejection *
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Unclear identity proof, recipe does not meet category rules, age mismatch..."
                  className="w-full p-3 rounded-xl border border-gray-300 text-xs focus:border-[#292929] outline-none bg-amber-50/20"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={!rejectReason}
                  className="min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold bg-[#292929] text-white hover:bg-[#B91C1C] disabled:opacity-40 cursor-pointer transition-all shadow-sm"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

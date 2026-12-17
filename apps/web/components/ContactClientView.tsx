'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { THEZAR_BRAND } from '@/lib/brand';
import type { SiteSettings } from '@/lib/types';

interface ContactClientViewProps {
  settings: SiteSettings;
  eyebrow?: string;
  heading?: string;
  description?: string;
}

export function ContactClientView({
  settings,
  eyebrow = 'CONTACT THEZAR',
  heading = "We're Here to Help You",
  description = 'Have questions about THEZAR Events, registration, payments, or participation? Connect with our Secretariat team for assistance.',
}: ContactClientViewProps) {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    registrationCode: '',
    category: 'General Enquiry',
    subject: '',
    message: '',
    consentAccepted: true,
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const phoneDisplay = settings.phone || THEZAR_BRAND.contact.phoneDisplay;
  const phoneHref = `tel:${phoneDisplay.replace(/[^+\d]/g, '')}`;
  const email = settings.email || THEZAR_BRAND.contact.email;
  const emailHref = `mailto:${email}`;
  const address = settings.address || THEZAR_BRAND.contact.address;
  const officeLabel = settings.officeLabel || THEZAR_BRAND.contact.officeLabel;
  const waNum = (settings.whatsappNumber || '919944704699').replace(/\D/g, '');
  const waHref = settings.whatsappMessage
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(settings.whatsappMessage)}`
    : `https://wa.me/${waNum}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not submit your enquiry. Please check your details.');
      } else {
        setSuccessMsg(data.message);
        setForm({
          fullName: '',
          phone: '',
          email: '',
          registrationCode: '',
          category: 'General Enquiry',
          subject: '',
          message: '',
          consentAccepted: true,
          website: '',
        });
      }
    } catch {
      setError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="flex-1 bg-white text-[#171717]">
      <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">{eyebrow}</p>
          <h1
            className="font-heading font-bold text-[#171717] leading-tight"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
          >
            {heading}
          </h1>
          <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">{description}</p>
        </div>
      </section>

      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-8 bg-[#FAFAFA]/60">
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Enquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#171717]">Send Your Enquiry</h2>
              <p className="text-sm text-[#64748B] mt-1">
                Submit your question below and our support team will respond.
              </p>
            </div>

            {successMsg && (
              <div
                role="status"
                className="p-4 rounded-[8px] bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] flex items-start gap-3 text-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-4 rounded-[8px] bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] flex items-start gap-3 text-sm"
              >
                <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-xs font-semibold text-[#171717] block">
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="text-xs font-semibold text-[#171717] block">
                    Mobile Number <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-xs font-semibold text-[#171717] block">
                    Email Address <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-category" className="text-xs font-semibold text-[#171717] block">
                    Enquiry Topic
                  </label>
                  <select
                    id="contact-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white focus:border-[#292929] focus:outline-none text-sm"
                  >
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Event Registration">Event Registration</option>
                    <option value="Tickets & QR Pass">Tickets &amp; QR Pass</option>
                    <option value="Sponsorship & Partnership">Sponsorship &amp; Partnership</option>
                    <option value="District Chapter">District Chapter</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="text-xs font-semibold text-[#171717] block">
                  Subject <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-xs font-semibold text-[#171717] block">
                  Message <span className="text-[#DC2626]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-[#E9B44C]" />
                <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
              </button>
            </form>
          </div>

          {/* Secretariat Info */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
                  DIRECT ASSISTANCE
                </p>
                <h2 className="font-heading text-xl font-bold text-[#171717] mt-1">{officeLabel}</h2>
              </div>

              <div className="space-y-4 text-sm text-[#292929]">
                <a href={phoneHref} className="flex items-start gap-3 hover:text-[#805A12] transition-colors">
                  <Phone className="w-5 h-5 text-[#805A12] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Phone</p>
                    <p className="text-[#64748B]">{phoneDisplay}</p>
                  </div>
                </a>
                <a href={emailHref} className="flex items-start gap-3 hover:text-[#805A12] transition-colors">
                  <Mail className="w-5 h-5 text-[#805A12] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Email</p>
                    <p className="text-[#64748B] break-all">{email}</p>
                  </div>
                </a>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#805A12] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Office Location</p>
                    <p className="text-[#64748B]">{address}</p>
                  </div>
                </div>
                {settings.contactHours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#805A12] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Support Hours</p>
                      <p className="text-[#64748B]">{settings.contactHours}</p>
                    </div>
                  </div>
                )}
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

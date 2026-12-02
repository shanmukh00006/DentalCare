import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MapPin, Phone, MessageCircle, Mail, Clock, Send, CheckCircle2, AlertCircle, Navigation } from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS, sanitizeIndianMobileInput } from '../constants/clinic';
import { submitContactForm } from '../services/api';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    message: '',
    website_url_hp: '', // Honeypot field for spam prevention
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanMobile = formData.mobile.replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10 || !/^[6-9]/.test(cleanMobile)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitContactForm(formData);
      setSuccessMsg(res.message);
      setFormData({
        name: '',
        mobile: '',
        email: '',
        message: '',
        website_url_hp: '',
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to send message. Please call our clinic directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact Us & Directions — {CLINIC_DETAILS.name} | Addanki, AP</title>
        <meta
          name="description"
          content="Contact Vijay's Dental Care in Addanki. Phone: +91 95509 54235. Address: Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki. Hours, map, and inquiry form."
        />
      </Helmet>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 text-left">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            Contact Hospital & Directions • Addanki, AP
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-[#0F2942] tracking-tight">
            We Are Here to Help Your Smile
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Reach out for consultation inquiries, appointments, or emergency dental assistance. Conveniently located on Bunglow Road in Addanki.
          </p>
        </div>

        {/* 2-Column Grid: Contact Information & Interactive Message Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Contact Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 block mb-1">
                  Hospital Location
                </span>
                <h3 className="text-lg font-black text-[#0F2942]">
                  {CLINIC_DETAILS.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {CLINIC_DETAILS.address}
                </p>
              </div>

              {/* Clinic Timings */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="font-extrabold text-[#0F2942] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-600" />
                  <span>Clinic Timings</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Mon – Sat Morning:</span>
                  <strong>{CLINIC_TIMINGS.weekdayMorning}</strong>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Mon – Sat Evening:</span>
                  <strong>{CLINIC_TIMINGS.weekdayEvening}</strong>
                </div>
                <div className="flex justify-between text-teal-900 bg-teal-50 p-1.5 rounded-xl border border-teal-200">
                  <span>Sunday Morning:</span>
                  <strong>{CLINIC_TIMINGS.sundayMorning}</strong>
                </div>
                <div className="text-[11px] text-amber-800 font-semibold text-right">
                  (Sunday Evening: Closed)
                </div>
              </div>

              {/* Direct Actions */}
              <div className="space-y-2 text-xs">
                <a
                  href={`tel:${CLINIC_DETAILS.phoneRaw}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-900 font-bold transition"
                >
                  <Phone className="w-4 h-4 text-teal-600" />
                  <span>Helpline: {CLINIC_DETAILS.phone}</span>
                </a>

                <a
                  href={CLINIC_DETAILS.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold transition"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>WhatsApp: {CLINIC_DETAILS.whatsappNumber}</span>
                </a>

                <a
                  href={`mailto:${CLINIC_DETAILS.publicEmail}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold transition truncate"
                >
                  <Mail className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="truncate">{CLINIC_DETAILS.publicEmail}</span>
                </a>
              </div>

              {/* Directions Button */}
              <div>
                <a
                  href={CLINIC_DETAILS.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 active:scale-95"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions in Google Maps</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Form & Map Embed */}
          <div className="lg:col-span-7 space-y-6">
            {/* Contact Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-5">
              <div>
                <h3 className="text-xl font-black text-[#0F2942]">
                  Send a Message to Clinic Administration
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Have a question about clinical treatments or timings? Send a message and our reception team will respond promptly.
                </p>
              </div>

              {successMsg && (
                <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Reddy"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                      10-Digit Mobile <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: sanitizeIndianMobileInput(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                      Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="email"
                      placeholder="name@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                    />
                  </div>

                  {/* Honeypot field (hidden from real users, bots fill it) */}
                  <div className="hidden" aria-hidden="true">
                    <input
                      type="text"
                      name="website_url_hp"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website_url_hp}
                      onChange={(e) => setFormData({ ...formData, website_url_hp: e.target.value })}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                      Message / Dental Inquiry <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Write your question or request..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`px-6 py-2.5 rounded-xl font-extrabold text-xs text-white shadow-md transition flex items-center gap-1.5 ${
                      isSubmitting
                        ? 'bg-slate-400 cursor-not-allowed'
                        : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/20 active:scale-95'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Embedded Google Map */}
            <div className="bg-white rounded-3xl p-2 border border-slate-200 shadow-lg overflow-hidden h-72">
              <iframe
                title="Google Maps Location"
                src={CLINIC_DETAILS.googleMapsEmbedUrl}
                className="w-full h-full rounded-2xl border-0"
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>

        </div>

      </div>
    </>
  );
};

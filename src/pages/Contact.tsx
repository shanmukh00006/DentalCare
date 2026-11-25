import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  MessageCircle, 
  Mail, 
  Clock, 
  Navigation, 
  Send, 
  CheckCircle2, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS } from '../data/mockData';

interface ContactPageProps {
  onOpenBooking: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onOpenBooking }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setPhone('');
      setMessage('');
      setSubmitted(false);
    }, 5000);
  };

  return (
    <div className="py-12 space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
          Contact VIJAY'S DENTAL CARE • Addanki, AP
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-[#0F2942] tracking-tight">
          We Are Here to Help Your Smile
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Reach out for appointment bookings, consultation inquiries, or emergency dental assistance. Conveniently located on Bunglow Road, opposite Sri Chaitanya School in Addanki.
        </p>
      </div>

      {/* Contact Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Phone */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">Emergency & Clinic Phone</h4>
            <p className="text-xs text-slate-500 mt-0.5">Direct reception & triage helpline</p>
          </div>
          <a
            href={`tel:${CLINIC_DETAILS.phone}`}
            className="block text-sm font-black text-teal-700 hover:text-teal-800 pt-1"
          >
            {CLINIC_DETAILS.phone}
          </a>
        </div>

        {/* Card 2: WhatsApp */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">WhatsApp Assistance</h4>
            <p className="text-xs text-slate-500 mt-0.5">Instant chat & directions support</p>
          </div>
          <a
            href={`https://wa.me/${CLINIC_DETAILS.rawWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-black text-emerald-700 hover:text-emerald-800 pt-1"
          >
            {CLINIC_DETAILS.whatsapp}
          </a>
        </div>

        {/* Card 3: Email */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">Public Clinic Email</h4>
            <p className="text-xs text-slate-500 mt-0.5">Doctor & clinical queries</p>
          </div>
          <a
            href={`mailto:${CLINIC_DETAILS.publicEmail}`}
            className="block text-xs font-black text-slate-800 hover:text-teal-700 pt-1 truncate"
            title={CLINIC_DETAILS.publicEmail}
          >
            {CLINIC_DETAILS.publicEmail}
          </a>
        </div>

        {/* Card 4: Timings */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">Clinic Operating Hours</h4>
            <p className="text-xs text-slate-500 mt-0.5">Mon–Sat: Split Shifts | Sun Morning</p>
          </div>
          <div className="text-[11px] font-bold text-slate-700 pt-1">
            09:00 AM – 02:00 PM<br />05:00 PM – 08:00 PM
          </div>
        </div>

      </div>

      {/* Main Location & Message Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: Address, Split Timings & Google Maps Embed */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 mt-1">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Clinic Location in Addanki</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                  <strong>{CLINIC_DETAILS.name}</strong><br />
                  {CLINIC_DETAILS.address}
                </p>
                <div className="mt-2 text-xs text-teal-800 font-bold bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200 inline-block">
                  Landmark: {CLINIC_DETAILS.landmark}
                </div>
              </div>
            </div>

            {/* Shift Breakdown Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-900 border-b border-slate-200 pb-1.5 flex justify-between">
                <span>Shift Schedule</span>
                <span>Operating Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Monday – Saturday (Morning):</span>
                <span className="font-bold text-slate-900">09:00 AM – 02:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Monday – Saturday (Evening):</span>
                <span className="font-bold text-slate-900">05:00 PM – 08:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Sunday Clinic & Consultation:</span>
                <span className="font-bold text-amber-700">09:00 AM – 01:00 PM</span>
              </div>
            </div>

            {/* Embedded Google Maps iframe */}
            <div className="h-64 rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
              <iframe
                title="Vijay's Dental Care Addanki Map"
                src="https://maps.google.com/maps?q=Vijay%27s+Dental+Care+Addanki+Andhra+Pradesh&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Direct Directions Action */}
            <div className="pt-1 flex flex-wrap gap-3">
              <a
                href={CLINIC_DETAILS.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>Open in Google Maps / Get Directions</span>
              </a>

              <button
                onClick={onOpenBooking}
                className="px-5 py-3 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white font-bold text-xs transition flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-teal-400" />
                <span>Book Appointment Online</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Interactive Message & Inquiry Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Send Us a Direct Message</h3>
              <p className="text-xs text-slate-500 mt-1">
                Have a question regarding treatments, braces, or dental implants? Drop us a note below.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-teal-50 border border-teal-200 text-center space-y-2 animate-in fade-in">
                <CheckCircle2 className="w-10 h-10 text-teal-600 mx-auto" />
                <h4 className="font-extrabold text-teal-900 text-sm">Message Sent Successfully</h4>
                <p className="text-xs text-teal-800">
                  Thank you! Our clinic desk will call or WhatsApp you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Mobile Number (10 Digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9550954235"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Your Message / Question
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your inquiry or preferred consultation time..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white transition"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry to Clinic</span>
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-100 text-center">
              <span className="text-[11px] text-slate-500">
                Need urgent care right now? Call our 24/7 Helpline: <strong>+91 95509 54235</strong>
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

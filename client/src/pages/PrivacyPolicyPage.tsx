import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, Lock, Heart, CheckCircle2 } from 'lucide-react';
import { CLINIC_DETAILS } from '../constants/clinic';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — {CLINIC_DETAILS.name}</title>
        <meta name="description" content="Privacy and data protection policy for patients of Vijay's Dental Care, Addanki." />
      </Helmet>

      <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-left">
        <div className="border-b border-slate-200 pb-5">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Patient Data Protection
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight mt-3">
            Privacy Policy & Clinical Confidentiality
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Last updated: {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-black text-[#0F2942]">1. Commitment to Patient Confidentiality</h2>
            <p>
              At <strong>VIJAY'S DENTAL CARE</strong>, we treat your personal and healthcare information with the highest level of confidentiality. We strictly collect only information necessary to schedule, confirm, and provide in-clinic dental treatments.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-[#0F2942]">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>Personal Identifiers:</strong> Patient name, contact mobile number, age, gender, and optional email address.</li>
              <li><strong>Clinical Appointment Information:</strong> Desired procedure, preferred doctor, time slot, and chief complaints.</li>
              <li><strong>In-Clinic Medical History:</strong> Records recorded during in-person clinical examination at our Addanki hospital.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-[#0F2942]">3. Zero Commercial Exploitation or Spam</h2>
            <p>
              We do <strong>not</strong> sell, rent, monetize, or disclose your contact details to third-party commercial marketing entities or pharmaceutical advertisers. Your phone number is strictly used for appointment confirmations, token generation, and urgent schedule alerts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-[#0F2942]">4. Secure Session & Data Storage</h2>
            <p>
              All online transactions and session exchanges are encrypted using industry-standard TLS. Administrative portals employ salted cryptographic password hashing and HttpOnly server-side sessions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-[#0F2942]">5. Contact Us Regarding Your Data</h2>
            <p className="text-xs">
              For any privacy inquiries or to update your patient records on file, contact our administration desk at <a href={`mailto:${CLINIC_DETAILS.adminEmail}`} className="text-teal-700 font-bold underline">{CLINIC_DETAILS.adminEmail}</a> or call <a href={`tel:${CLINIC_DETAILS.phoneRaw}`} className="text-teal-700 font-bold underline">{CLINIC_DETAILS.phone}</a>.
            </p>
          </section>
        </div>
      </div>
    </>
  );
};

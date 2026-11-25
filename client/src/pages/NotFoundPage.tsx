import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { CLINIC_DETAILS } from '../constants/clinic';
import { Home, Calendar, Phone, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Page Not Found (404) — {CLINIC_DETAILS.name}</title>
      </Helmet>

      <div className="min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full text-center space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 font-black text-3xl shadow-inner">
            404
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-[#0F2942]">Page Not Found</h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              The page you are looking for does not exist or may have been relocated.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F2942] hover:bg-[#1a3e61] text-white text-xs font-bold transition shadow"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            <Link
              to="/book-appointment"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Link>
          </div>

          <div className="pt-4 border-t border-slate-100 text-slate-400 text-xs">
            Need immediate help? Call clinic reception:{' '}
            <a href={`tel:${CLINIC_DETAILS.phoneRaw}`} className="text-teal-700 font-bold hover:underline">
              {CLINIC_DETAILS.phone}
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

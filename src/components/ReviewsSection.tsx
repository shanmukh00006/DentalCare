import React, { useState } from 'react';
import { 
  Star, 
  CheckCircle2, 
  MessageSquare, 
  ThumbsUp, 
  ArrowRight, 
  ExternalLink,
  ShieldCheck,
  Calendar,
  Sparkles
} from 'lucide-react';

interface ReviewsSectionProps {
  onOpenBooking: () => void;
}

interface Review {
  id: string;
  patientName: string;
  location: string;
  treatmentTag: string;
  rating: number;
  dateAgo: string;
  reviewText: string;
  verifiedVisit: boolean;
  doctorConsulted: string;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ onOpenBooking }) => {
  const [filter, setFilter] = useState<string>('all');

  const reviews: Review[] = [
    {
      id: 'rev-1',
      patientName: 'K. Venkateswara Rao',
      location: 'NSP Colony, Addanki',
      treatmentTag: 'Root Canal Treatment',
      rating: 5,
      dateAgo: '2 weeks ago',
      reviewText: 'I was in unbearable throbbing pain for two nights before visiting Vijay\'s Dental Care. Dr. Jaganmohanarao Velaga and Dr. Gayathri handled my root canal with computerized local anesthesia—I felt zero pain during the entire procedure. Best dental clinic in Addanki!',
      verifiedVisit: true,
      doctorConsulted: 'Dr. Jaganmohanarao Velaga'
    },
    {
      id: 'rev-2',
      patientName: 'Sravani Manepalli',
      location: 'Addanki Town',
      treatmentTag: 'Orthodontic Braces',
      rating: 5,
      dateAgo: '1 month ago',
      reviewText: 'Got my ceramic braces done by Dr. Jaganmohanarao Velaga (MDS Orthodontics). In just 9 months, my irregular teeth and front gaps are completely aligned. The clinic is spotlessly clean with Class-B autoclave sterilization pouches opened in front of us.',
      verifiedVisit: true,
      doctorConsulted: 'Dr. Jaganmohanarao Velaga'
    },
    {
      id: 'rev-3',
      patientName: 'B. Subbaiah Chowdary',
      location: 'Bunglow Road, Addanki',
      treatmentTag: 'Dental Implants',
      rating: 5,
      dateAgo: '3 weeks ago',
      reviewText: 'Replaced two missing lower molars with dental implants. Both Dr. Gayathri and Dr. Jaganmohanarao explained the step-by-step healing process clearly. I can chew all foods normally again. Upfront billing with ₹0 online advance—everything paid comfortably at reception.',
      verifiedVisit: true,
      doctorConsulted: 'Both Doctors Available'
    },
    {
      id: 'rev-4',
      patientName: 'Praveen Kumar Y.',
      location: 'Near Sri Chaitanya School, Addanki',
      treatmentTag: 'Wisdom Tooth Extraction',
      rating: 5,
      dateAgo: 'A month ago',
      reviewText: 'My lower wisdom tooth was horizontally impacted and swollen. Dr. Kilaru Gayathri removed it atraumatically in under 20 minutes without any post-operative facial swelling. Very caring and gentle approach for anxious patients.',
      verifiedVisit: true,
      doctorConsulted: 'Dr. Kilaru Gayathri'
    },
    {
      id: 'rev-5',
      patientName: 'Lalitha Devi M.',
      location: 'Addanki',
      treatmentTag: 'Crowns and Bridges',
      rating: 5,
      dateAgo: '2 months ago',
      reviewText: 'Got a Zirconia ceramic crown fitted after my root canal. The bite fitting is perfect and matches my original teeth shade seamlessly. Courteous staff and very clean operatories on Bunglow Road.',
      verifiedVisit: true,
      doctorConsulted: 'Dr. Kilaru Gayathri'
    },
    {
      id: 'rev-6',
      patientName: 'N. Rajesh',
      location: 'Addanki Rural',
      treatmentTag: 'Scaling & Root Planing',
      rating: 5,
      dateAgo: 'Recent Visit',
      reviewText: 'Ultrasonic cleaning for bleeding gums and tartar removal was totally comfortable. Gums feel firm and fresh. Transparent treatment and genuine doctor guidance without pushy sales.',
      verifiedVisit: true,
      doctorConsulted: 'Both Doctors Available'
    }
  ];

  const categories = [
    { id: 'all', label: 'All Reviews (500+)' },
    { id: 'Root Canal Treatment', label: 'Root Canal' },
    { id: 'Orthodontic Braces', label: 'Braces' },
    { id: 'Dental Implants', label: 'Implants' },
    { id: 'Wisdom Tooth Extraction', label: 'Wisdom Tooth' },
  ];

  const filteredReviews = filter === 'all'
    ? reviews
    : reviews.filter((r) => r.treatmentTag === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header & Rating Overview */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-50 px-3.5 py-1 rounded-full border border-teal-200">
          Verified Patient Trust • Addanki
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#0F2942]">
          Patient Reviews & Clinical Testimonials
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Real feedback from patients treated at Vijay's Dental Care by <strong>Dr. Jaganmohanarao Velaga (14+ yrs)</strong> and <strong>Dr. Kilaru Gayathri (9+ yrs)</strong>.
        </p>

        {/* Overall Score Card */}
        <div className="mt-6 p-6 rounded-3xl bg-gradient-to-r from-[#0F2942] to-[#1E3A56] text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 max-w-2xl mx-auto">
          <div className="flex items-center gap-4 text-left">
            <div className="text-4xl sm:text-5xl font-black text-amber-400 font-mono">
              4.9★
            </div>
            <div>
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <div className="text-xs font-bold text-slate-200 mt-0.5">
                500+ Verified Patient Reviews on Google
              </div>
              <div className="text-[11px] text-teal-300">
                100% Class-B Sterilization • Zero Waiting Protocol
              </div>
            </div>
          </div>

          <a
            href="https://www.google.com/searchviewer/10?svid=CCYSESoPCg0vZy8xMWZtejR2bXg4GAo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
          >
            <span>Write a Review on Google</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 justify-start sm:justify-center no-scrollbar">
        {categories.map((cat) => {
          const isActive = filter === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#0F2942] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-3">
              {/* Star Rating & Treatment Tag */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                  {rev.treatmentTag}
                </span>
              </div>

              {/* Patient Review Text */}
              <p className="text-xs text-slate-700 leading-relaxed italic">
                "{rev.reviewText}"
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-extrabold text-[#0F2942]">{rev.patientName}</h4>
                  <span className="text-[10px] text-slate-400">{rev.location} • {rev.dateAgo}</span>
                </div>
                {rev.verifiedVisit && (
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>

              <div className="text-[10px] text-slate-500 pt-1 flex items-center justify-between">
                <span>Care by: <strong>{rev.doctorConsulted}</strong></span>
                <button
                  onClick={onOpenBooking}
                  className="text-teal-700 hover:text-teal-800 font-bold hover:underline"
                >
                  Book Slot →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom CTA Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-teal-700 via-teal-600 to-[#0F2942] text-white text-center space-y-4 shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-2xl font-black">Experience Painless, Precision Dental Care in Addanki</h3>
        <p className="text-xs sm:text-sm text-teal-100 max-w-xl mx-auto leading-relaxed">
          Join hundreds of satisfied patients who trust Vijay's Dental Care for gentle root canals, orthodontic braces, implants, and general dentistry.
        </p>
        <button
          onClick={onOpenBooking}
          className="px-7 py-3 rounded-xl bg-white text-[#0F2942] hover:bg-teal-50 font-extrabold text-sm shadow-md transition active:scale-95"
        >
          Book Your Appointment Today
        </button>
      </div>

    </div>
  );
};

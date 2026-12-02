export const CLINIC_DETAILS = {
  name: "VIJAY'S DENTAL CARE",
  tagline: "Orthodontics and Comprehensive Dental Care",
  motto: "Patient-Focused Dental Care in Addanki",
  address: "Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201, India",
  phone: "+91 95509 54235",
  phoneRaw: "+919550954235",
  whatsappNumber: "9550954235",
  whatsappLink: "https://wa.me/919550954235",
  publicEmail: "drjaganmohanvelaga@gmail.com",
  adminEmail: "vijaydental2026@gmail.com",
  googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Bunglow+road,+opp.+sri+chaitanya+school,+NSP+Colony,+Addanki,+Andhra+Pradesh+523201",
  googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3839.294241639735!2d79.97059737489887!3d15.81454528482991!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bb5a2e57b9b7391%3A0xb629391ab6f76c5b!2sVijay&#39;s%20speciality%20dental%20care!5e0!3m2!1sen!2sin!4v1710000000000!5m2!1sen!2sin",
  paymentPolicy: "₹0 Online Advance — Pay Directly at Vijay's Dental Care Reception. Accepted: Cash, UPI, Google Pay, PhonePe, Paytm, Debit/Credit Cards.",
};

export const CLINIC_TIMINGS = {
  weekdayMorning: "09:00 AM – 02:00 PM",
  weekdayEvening: "05:00 PM – 08:00 PM",
  sundayMorning: "09:00 AM – 01:00 PM",
  sundayEvening: "CLOSED",
};

export interface DoctorProfile {
  id: string;
  name: string;
  bookingName: string;
  qualification: string;
  experienceYears: number;
  experienceLabel: string;
  specialty: string;
  email: string;
  bio: string;
  practiceAreas: string[];
}

export const DOCTORS: DoctorProfile[] = [
  {
    id: "dr-jaganmohanarao",
    name: "Dr. Jaganmohanarao Velaga",
    bookingName: "Jaganmohanarao",
    qualification: "MDS (Orthodontics)",
    experienceYears: 14,
    experienceLabel: "14+ Years Clinical Experience",
    specialty: "Orthodontics and Comprehensive Dental Care",
    email: "drjaganmohanvelaga@gmail.com",
    bio: "An experienced dental specialist with more than 14 years of clinical experience in Addanki, providing comprehensive dental care and orthodontic treatment for patients of different age groups.",
    practiceAreas: [
      "Orthodontic Braces & Clear Aligners",
      "Gentle Root Canal Treatment (RCT)",
      "Zirconia Crowns and Bridges",
      "Dental Implants Rehabilitation",
      "Surgical Third Molar Extractions",
      "Preventive Periodontal Therapy",
    ],
  },
  {
    id: "dr-kilaru-gayathri",
    name: "Dr. Kilaru Gayathri",
    bookingName: "Gayathri",
    qualification: "BDS (Dental Surgeon)",
    experienceYears: 9,
    experienceLabel: "9+ Years Clinical Experience",
    specialty: "Dental Surgery and Comprehensive Dental Care",
    email: "drjaganmohanvelaga@gmail.com",
    bio: "An experienced dental surgeon with more than nine years of dedicated clinical practice at Vijay's Dental Care. Experienced in root canal treatments, prosthetic crown rehabilitation, surgical third molar extractions, preventive periodontal care, orthodontic alignments and family dentistry.",
    practiceAreas: [
      "Endodontic Root Canal Treatments",
      "Aesthetic Crowns and Bridges",
      "Surgical Wisdom Tooth Extractions",
      "Ultrasonic Scaling and Periodontal Care",
      "Orthodontic Alignments & Preventative Care",
      "Comprehensive Family Dentistry",
    ],
  },
];

export interface TreatmentItem {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  clinicalDetails: string[];
  isDefault?: boolean;
  isCore?: boolean;
}

export const TREATMENTS: TreatmentItem[] = [
  {
    id: "consultation",
    slug: "general-consultation",
    name: "General Consultation & Oral Health Checkup",
    shortDesc: "Comprehensive oral examination and specialist consultation.",
    fullDesc: "A complete clinical evaluation of teeth, gums, occlusion, and oral health. Recommended for all first-time visitors, annual checkups, and dental discomfort.",
    clinicalDetails: [
      "Clinical tooth-by-tooth assessment and chart review",
      "Screening for caries, enamel wear, and plaque accumulation",
      "Personalized, transparent treatment plan with ₹0 online advance",
      "Preventive oral hygiene and maintenance guidance",
    ],
    isDefault: true,
    isCore: false,
  },
  {
    id: "rct",
    slug: "root-canal-treatment",
    name: "Root Canal Treatment (RCT)",
    shortDesc: "Gentle single-sitting and multi-visit root canal treatment subject to clinical assessment.",
    fullDesc: "Endodontic procedure that removes inflamed or infected pulp, thoroughly disinfects root canals, and seals the tooth to preserve your natural smile.",
    clinicalDetails: [
      "Modern local anaesthesia techniques for comfortable treatment",
      "Precision canal cleaning and apex localization",
      "Biocompatible sealers to protect against recurring infection",
      "Preparation for protective zirconia or ceramic dental crown",
    ],
    isDefault: false,
    isCore: true,
  },
  {
    id: "braces",
    slug: "orthodontic-braces",
    name: "Orthodontic Braces",
    shortDesc: "Metal braces, ceramic braces and appropriate clear-aligner options.",
    fullDesc: "Specialized orthodontic therapy led by resident MDS specialist Dr. Jaganmohanarao Velaga to correct malocclusions, crowded teeth, gap spacing, and bite irregularities.",
    clinicalDetails: [
      "Standard robust metal bracket systems",
      "Tooth-colored aesthetic ceramic brackets",
      "Clear aligner trays for discreet lifestyle correction",
      "Regular scheduled adjustments with low waiting protocol",
    ],
    isDefault: false,
    isCore: true,
  },
  {
    id: "crowns-bridges",
    slug: "crowns-and-bridges",
    name: "Crowns and Bridges",
    shortDesc: "Zirconia and ceramic restorations for damaged or missing teeth.",
    fullDesc: "Custom-milled fixed prosthetics engineered to restore structural strength, chewing ability, and aesthetic shape following root canal treatment or tooth loss.",
    clinicalDetails: [
      "High-strength monolithic zirconia crowns",
      "Layered ceramic restorations for natural translucency",
      "Fixed dental bridges anchored to adjacent abutments",
      "Digital shade matching for seamless cosmetic integration",
    ],
    isDefault: false,
    isCore: true,
  },
  {
    id: "dental-implants",
    slug: "dental-implants",
    name: "Dental Implants",
    shortDesc: "Titanium implant solutions for suitable patients after clinical assessment.",
    fullDesc: "Permanent, bio-integrated titanium post anchored directly into the jawbone, providing an immovable foundation for individual ceramic crowns or bridges.",
    clinicalDetails: [
      "Comprehensive bone density and ridge evaluation",
      "Biocompatible medical-grade titanium fixture",
      "Prevents bone loss and shifting of neighboring teeth",
      "Restores natural chewing power with permanent feel",
    ],
    isDefault: false,
    isCore: true,
  },
  {
    id: "wisdom-tooth",
    slug: "wisdom-tooth-extraction",
    name: "Wisdom Tooth Extraction",
    shortDesc: "Assessment and surgical removal of impacted or problematic third molars.",
    fullDesc: "Expert clinical removal of impacted, partially erupted, or painfully decayed third molars to alleviate localized jaw pain and prevent damage to neighboring second molars.",
    clinicalDetails: [
      "Radiographic pre-surgical evaluation",
      "Gentle local anesthesia and atraumatic surgical technique",
      "Rapid clotting protocols to minimize post-operative swelling",
      "Clear post-procedure care guidelines and direct helpline",
    ],
    isDefault: false,
    isCore: true,
  },
  {
    id: "scaling",
    slug: "scaling-and-root-planing",
    name: "Scaling and Root Planing",
    shortDesc: "Ultrasonic cleaning, plaque/tartar removal, deep periodontal cleaning.",
    fullDesc: "Preventative and therapeutic hygiene procedure utilizing ultrasonic tips to dislodge hardened supragingival and subgingival calculus, arresting gum bleeding and gingivitis.",
    clinicalDetails: [
      "Gentle ultrasonic cavitation technology",
      "Removal of tough nicotine, tea, and coffee stains",
      "Subgingival curettage for inflamed periodontal pockets",
      "Enamel polishing to resist future bacterial adhesion",
    ],
    isDefault: false,
    isCore: true,
  },
];

/**
 * Strip all non-numeric characters and clamp to 10-digit Indian mobile input
 */
export function sanitizeIndianMobileInput(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
}

/**
 * Parse various clinic date strings ("Thu, 03 Dec 2026", "2026-12-03", ISO) into YYYY-MM-DD
 */
export function toIsoDateKey(dateInput?: string | Date | null): string | null {
  if (!dateInput) return null;
  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return null;
    const y = dateInput.getFullYear();
    const m = String(dateInput.getMonth() + 1).padStart(2, '0');
    const d = String(dateInput.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const trimmed = String(dateInput).trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  // Strip optional leading weekday like "Thu, "
  const normalized = trimmed.replace(/^[A-Za-z]{3},\s*/, '');
  const parsed = new Date(normalized);
  if (isNaN(parsed.getTime())) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse DB timestamp safely (handles SQLite UTC "YYYY-MM-DD HH:MM:SS" and ISO strings)
 */
export function parseDbTimestamp(raw?: string | null): Date {
  if (!raw) return new Date();
  const str = String(raw).trim();
  // SQLite CURRENT_TIMESTAMP produces "YYYY-MM-DD HH:MM:SS" in UTC without Z
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
    return new Date(str.replace(' ', 'T') + 'Z');
  }
  const parsed = new Date(str);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Format booking creation date/time cleanly in IST (India Standard Time)
 */
export function formatBookingDate(raw?: string | null, includeTime = true): string {
  const dateObj = parseDbTimestamp(raw);
  try {
    const options: Intl.DateTimeFormatOptions = {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit', hour12: true } : {}),
    };
    return dateObj.toLocaleString('en-IN', options);
  } catch {
    return dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}

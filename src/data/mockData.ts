import { Doctor, Treatment, SymptomGuide, SmileTransformation, QueuePatient, ClinicRoom } from '../types';

export const CLINIC_DETAILS = {
  name: "VIJAY'S DENTAL CARE",
  tagline: "Advanced Dental Care & Implant Centre",
  address: "Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201, India",
  landmark: "Opposite Sri Chaitanya School, NSP Colony",
  phone: "+91 95509 54235",
  rawPhone: "9550954235",
  whatsapp: "+91 95509 54235",
  rawWhatsapp: "9550954235",
  publicEmail: "drjaganmohanvelaga@gmail.com",
  adminLoginEmail: "vijaydental2026@gmail.com",
  adminNotificationInbox: "vijaydental2026@gmail.com",
  googleMapsDirectionsUrl: "https://www.google.com/maps?sca_esv=f203377ceea24bc3&mstk=AUtExfCcBNhpmSNnHGZQ2zvsAPxiBy53tM-6HnexyIouUNpgDVUUtCMec1e1Bacr3AjvygyRRR0QOJPW4SMxvJcInTgiE_KoeuJFyAFaEST1NQHUktdvHX_QFpgd7VeO0p--6bsI4czxRSp72xM6y8OBZotIswb3qwnwAemLlJXV4VR8Tm1aYTN8VP7H_96EnRz3Ch0jv4M7RSblVq9tSTGkRPLOfGgj65_CjQqohZGwmz14akSwF_7JsCB2i1GI3tZFjxLUmplv49Zz76f6l3HevVog&hl=en&pvq=Cg0vZy8xMWZtejR2bXg4Si52aWpheSdzIHNwZWNpYWxpdHkgZGVudGFsIGNhcmUgYWRkYW5raSByZXZpZXdzgAEBkAEB&fvr=1&vet=10CAAQoqAOahcKEwjY89aLwKOYAxUAAAAAHQAAAAAQBg..i&cs=1&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KcFACWuF8Uo6MYu3WWTuNBvy&daddr=Bunglow+road,+opp.+sri+chaitanya+school,+NSP+Colony,+Addanki,+Andhra+Pradesh+523201",
};

export const CLINIC_TIMINGS = {
  weekdayMorning: '09:00 AM – 02:00 PM',
  weekdayEvening: '05:00 PM – 08:00 PM',
  sunday: '09:00 AM – 01:00 PM',
  summary: 'Mon – Sat: 9:00 AM – 2:00 PM & 5:00 PM – 8:00 PM | Sun: 9:00 AM – 1:00 PM'
};

const WEEKDAY_MORNING_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '01:00 PM', '01:30 PM'
];

const WEEKDAY_EVENING_SLOTS = [
  '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM',
  '07:00 PM', '07:30 PM'
];

const SUNDAY_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'
];

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-jaganmohanarao',
    name: 'Dr. Jaganmohanarao Velaga',
    degrees: 'MDS (Orthodontics)',
    specialty: 'Orthodontics & Complete Dental Care',
    experienceYears: 14,
    rating: 4.98,
    reviewsCount: 340,
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
    liveStatus: 'available',
    statusText: 'Available in Consultation Suite 1',
    nextSlotText: 'Available Today (Morning & Evening)',
    bio: 'Experienced dental specialist with 14+ years of dedicated clinical practice at Vijay\'s Dental Care, Addanki. Expert in comprehensive dental treatments, orthodontic braces, dental implants, root canals, crowns, and oral health care.',
    keyExpertise: [
      'Orthodontic Braces & Aligners',
      'Dental Implants',
      'Crowns and Bridges',
      'Root Canal Treatment',
      'Wisdom Tooth Extractions',
      'Scaling and Root Planing'
    ],
    weeklySchedule: [
      { day: 'Mon', isToday: true, morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Tue', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Wed', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Thu', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Fri', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Sat', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Sun', morningShifts: SUNDAY_SLOTS, eveningShifts: [] }
    ]
  },
  {
    id: 'dr-kilaru-gayathri',
    name: 'Dr. Kilaru Gayathri',
    degrees: 'BDS (Dental Surgeon)',
    specialty: 'Dental Surgeon & Complete Dental Care',
    experienceYears: 9,
    rating: 4.96,
    reviewsCount: 295,
    image: 'https://images.unsplash.com/photo-1594824813682-1d5754cbceb3?auto=format&fit=crop&q=80&w=600',
    liveStatus: 'available',
    statusText: 'Available in Operatory 1',
    nextSlotText: 'Available Today (Morning & Evening)',
    bio: 'Dedicated dental surgeon with over 9+ years of clinical excellence at Vijay\'s Dental Care, Addanki. Provides pain-free root canals, precision crowns and bridges, wisdom tooth extractions, gum care, braces, and general dentistry for all age groups.',
    keyExpertise: [
      'Root Canal Treatment',
      'Crowns and Bridges',
      'Scaling and Root Planing',
      'Wisdom Tooth Extraction',
      'Orthodontic Braces',
      'Dental Implants'
    ],
    weeklySchedule: [
      { day: 'Mon', isToday: true, morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Tue', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Wed', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Thu', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Fri', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Sat', morningShifts: WEEKDAY_MORNING_SLOTS, eveningShifts: WEEKDAY_EVENING_SLOTS },
      { day: 'Sun', morningShifts: SUNDAY_SLOTS, eveningShifts: [] }
    ]
  }
];

export const TREATMENTS: Treatment[] = [
  {
    id: 'consultation',
    title: 'General Consultation',
    category: 'general',
    categoryLabel: 'Comprehensive Oral Checkup & Triage',
    icon: 'Stethoscope',
    shortDesc: 'Comprehensive clinical oral examination, digital assessment, and personalized treatment plan by resident specialists.',
    fullOverview: 'Not sure which dental treatment you need? General Consultation at Vijay\'s Dental Care is the recommended default starting point. Our experienced resident doctors perform a gentle, thorough examination of your teeth, gums, and jaw, discussing findings and recommending only required treatments with complete transparency.',
    whoNeedsIt: [
      'First-time visitors or patients unsure of their exact dental issue',
      'Routine 6-month preventive checkup and cleaning advice',
      'Mild tooth discomfort, bleeding gums, or food lodgement',
      'Second opinions on proposed dental procedures'
    ],
    procedureSteps: [
      {
        step: 'Step 1',
        title: 'Clinical Oral Examination',
        description: 'Gentle physical and visual inspection of all teeth, gums, and oral tissues.',
        duration: '15 mins'
      },
      {
        step: 'Step 2',
        title: 'Treatment Planning & Discussion',
        description: 'Clear explanation of treatment options and transparent in-clinic fee breakdown.',
        duration: '15 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  },
  {
    id: 'rct',
    title: 'Root Canal Treatment',
    category: 'endodontics',
    categoryLabel: 'Painless Natural Tooth Saving',
    icon: 'Activity',
    shortDesc: 'Painless procedure to clean and seal infected pulp, relieving severe toothache and saving natural teeth.',
    fullOverview: 'Root Canal Treatment at Vijay\'s Dental Care relieves severe throbbing pain caused by deep tooth decay, fracture, or nerve infection. The infected pulp tissue is thoroughly cleansed and sealed hermetically, saving your natural tooth from extraction.',
    whoNeedsIt: [
      'Severe throbbing toothache or night pain',
      'Sharp sensitivity when drinking hot or cold water',
      'Swelling or tenderness on gums near a tooth',
      'Deep tooth cavity or cracked/broken tooth'
    ],
    procedureSteps: [
      {
        step: 'Step 1',
        title: 'Gentle Numbing & Infection Removal',
        description: 'Computerized gentle local anesthesia followed by complete cleansing of the root canals.',
        duration: '35 mins'
      },
      {
        step: 'Step 2',
        title: 'Bio-Sealing & Protective Cap Fitting',
        description: 'Biocompatible canal sealing and preparation for a protective dental crown.',
        duration: '25 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  },
  {
    id: 'braces',
    title: 'Orthodontic Braces',
    category: 'orthodontics',
    categoryLabel: 'Teeth Straightening & Alignment',
    icon: 'CheckCircle',
    shortDesc: 'Ceramic, metal self-ligating brackets and aligners to correct crooked, spaced, or irregular teeth.',
    fullOverview: 'Orthodontic Braces at Vijay\'s Dental Care align irregular, crowded, or forwardly placed teeth into a beautiful, functional smile. Proper alignment improves chewing balance, prevents gum problems, and restores facial harmony.',
    whoNeedsIt: [
      'Crooked, overlapping, or rotated teeth',
      'Noticeable gaps between front teeth (Diastema)',
      'Overbite, underbite, or crossbite problems',
      'Desire for straight teeth and confident smile'
    ],
    procedureSteps: [
      {
        step: 'Step 1',
        title: 'Smile Analysis & Measurement',
        description: 'Digital photos, study models, and customized treatment planning.',
        duration: '30 mins'
      },
      {
        step: 'Step 2',
        title: 'Gentle Bracket Placement',
        description: 'Fixing brackets and gentle memory-wire placement to begin alignment.',
        duration: '40 mins'
      },
      {
        step: 'Follow-ups',
        title: 'Periodic Progress Reviews',
        description: 'Monthly wire adjustments as teeth move gradually into ideal position.',
        duration: '15 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  },
  {
    id: 'crowns_bridges',
    title: 'Crowns and Bridges',
    category: 'prosthetics',
    categoryLabel: 'Tooth Cap & Fixed Replacement',
    icon: 'Shield',
    shortDesc: 'High-strength Zirconia and ceramic crowns (caps) and fixed bridges to restore chewing and tooth strength.',
    fullOverview: 'Crowns completely encase a weakened, broken, or post-RCT tooth to prevent fracturing and restore natural chewing power. Fixed dental bridges replace missing teeth by anchoring to adjacent natural teeth without requiring removable dentures.',
    whoNeedsIt: [
      'Teeth treated with root canal that require crown protection',
      'Severely cracked, broken, or worn-down teeth',
      'Missing one or more teeth requiring fixed bridge',
      'Discolored or misshapen front teeth'
    ],
    procedureSteps: [
      {
        step: 'Step 1',
        title: 'Tooth Shaping & Impression',
        description: 'Precise preparation of the tooth and accurate impression for custom laboratory crafting.',
        duration: '30 mins'
      },
      {
        step: 'Step 2',
        title: 'Permanent Fixing & Bite Balancing',
        description: 'Strong clinical bonding of the custom crown/bridge with comfort check.',
        duration: '20 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  },
  {
    id: 'implants',
    title: 'Dental Implants',
    category: 'implants',
    categoryLabel: 'Permanent Tooth Replacement',
    icon: 'Sparkles',
    shortDesc: 'Permanent titanium tooth roots fixed in the jawbone for missing teeth, looking and feeling natural.',
    fullOverview: 'Dental implants are the permanent, lifelong gold standard for replacing missing teeth. A biocompatible titanium post fuses directly with the jawbone, supporting a lifelike ceramic crown that looks, feels, and functions just like your original tooth.',
    whoNeedsIt: [
      'Single or multiple missing teeth',
      'Difficulty chewing food comfortably',
      'Loose, uncomfortable removable dentures',
      'Preventing jawbone loss and premature facial aging'
    ],
    procedureSteps: [
      {
        step: 'Step 1',
        title: 'Bone Examination & 3D Planning',
        description: 'Digital X-ray assessment of bone width and implant position planning.',
        duration: '30 mins'
      },
      {
        step: 'Step 2',
        title: 'Painless Implant Placement',
        description: 'Gentle keyhole placement of titanium root under local anesthesia.',
        duration: '40 mins'
      },
      {
        step: 'Step 3',
        title: 'Permanent Crown Placement',
        description: 'Fixing final ceramic crown for lifelong chewing and natural appearance.',
        duration: '25 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  },
  {
    id: 'wisdom_tooth',
    title: 'Wisdom Tooth Extraction',
    category: 'surgery',
    categoryLabel: 'Painless Tooth Removal',
    icon: 'Scissors',
    shortDesc: 'Atraumatic surgical removal of impacted, painful, or misaligned wisdom teeth with minimal recovery time.',
    fullOverview: 'Wisdom teeth impacted under the gums can cause severe jaw pain, cheek biting, facial swelling, and damage to adjacent healthy molars. At Vijay\'s Dental Care, extractions are performed atraumatically with local anesthesia for maximum patient comfort.',
    whoNeedsIt: [
      'Severe wisdom tooth pain, cheek swelling, or difficulty opening mouth',
      'Food impaction behind the last molar causing decay',
      'Partially erupted tooth causing recurrent gum infection',
      'Severely broken tooth that cannot be saved'
    ],
    procedureSteps: [
      {
        step: 'Step 1',
        title: 'Pre-Op X-Ray & Painless Numbing',
        description: 'Digital X-ray evaluation of tooth roots and gentle local numbing.',
        duration: '10 mins'
      },
      {
        step: 'Step 2',
        title: 'Atraumatic Tooth Removal',
        description: 'Gentle removal with specialized instruments minimizing tissue disturbance.',
        duration: '20 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  },
  {
    id: 'scaling_planing',
    title: 'Scaling and Root Planing',
    category: 'periodontics',
    categoryLabel: 'Deep Cleaning & Gum Care',
    icon: 'Activity',
    shortDesc: 'Ultrasonic removal of hardened tartar, plaque, and bacteria to treat bleeding gums and bad breath.',
    fullOverview: 'Plaque and hardened tartar buildup beneath the gums contain harmful bacteria that cause gum inflammation, bleeding, foul breath, and loose teeth. Scaling and root planing painlessly cleans beneath the gum line, restoring pink, healthy, firm gums.',
    whoNeedsIt: [
      'Bleeding gums while brushing or eating',
      'Persistent bad breath or bad taste',
      'Yellow or brown tartar deposits on teeth',
      'Swollen, tender, or receding gum margins'
    ],
    procedureSteps: [
      {
        step: 'Single Visit',
        title: 'Ultrasonic Debridement & Polishing',
        description: 'Ultrasonic vibrations painlessly lift away hardened calculus and polish enamel smooth.',
        duration: '30-40 mins'
      }
    ],
    doctorsAvailable: 'Performed by both Dr. Jaganmohanarao Velaga & Dr. Kilaru Gayathri'
  }
];

export const SYMPTOMS: SymptomGuide[] = [
  {
    id: 'toothache',
    label: 'Toothache / Sensitivity',
    icon: 'Zap',
    treatmentId: 'rct',
    treatmentTitle: 'Root Canal Treatment',
    estimatedVisitTime: '40 mins (Single Visit)',
    keyHighlight: 'Pain-free relief for infected or deeply decayed teeth'
  },
  {
    id: 'crooked-teeth',
    label: 'Crooked / Irregular Teeth',
    icon: 'CheckCircle',
    treatmentId: 'braces',
    treatmentTitle: 'Orthodontic Braces',
    estimatedVisitTime: '30 mins Consultation',
    keyHighlight: 'Straighten crooked or spaced teeth permanently'
  },
  {
    id: 'broken-tooth',
    label: 'Broken / Weak Tooth',
    icon: 'Shield',
    treatmentId: 'crowns_bridges',
    treatmentTitle: 'Crowns and Bridges',
    estimatedVisitTime: '30 mins Tooth Protection',
    keyHighlight: 'Restore broken teeth and fill gaps with fixed ceramic caps'
  },
  {
    id: 'missing-tooth',
    label: 'Missing Tooth',
    icon: 'Sparkles',
    treatmentId: 'implants',
    treatmentTitle: 'Dental Implants',
    estimatedVisitTime: '30 mins Permanent Solution',
    keyHighlight: 'Permanent titanium replacement tooth with natural chewing power'
  },
  {
    id: 'wisdom-pain',
    label: 'Wisdom Tooth Pain / Swelling',
    icon: 'Scissors',
    treatmentId: 'wisdom_tooth',
    treatmentTitle: 'Wisdom Tooth Extraction',
    estimatedVisitTime: '30 mins Painless Removal',
    keyHighlight: 'Atraumatic relief from impacted wisdom tooth swelling'
  },
  {
    id: 'bleeding-gums',
    label: 'Gum Bleeding / Tartar & Bad Odor',
    icon: 'Activity',
    treatmentId: 'scaling_planing',
    treatmentTitle: 'Scaling and Root Planing',
    estimatedVisitTime: '35 mins Deep Cleaning',
    keyHighlight: 'Ultrasonic removal of tartar & halts gum bleeding'
  }
];

export const SMILE_TRANSFORMATIONS: SmileTransformation[] = [
  {
    id: 'case-1',
    title: 'Orthodontic Braces Alignment for Crooked Teeth',
    tag: 'Orthodontic Braces',
    treatmentName: 'Orthodontic Braces',
    patientAge: 21,
    duration: '10 Months',
    beforeImg: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=800',
    afterImg: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=800',
    caseSummary: 'Patient presented with severe upper and lower crowding. Successfully aligned with orthodontic braces, achieving an even smile arch.'
  },
  {
    id: 'case-2',
    title: 'Root Canal & Zirconia Crown Restoration',
    tag: 'Root Canal & Crown',
    treatmentName: 'Root Canal Treatment',
    patientAge: 34,
    duration: '2 Visits (3 Days)',
    beforeImg: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800',
    afterImg: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800',
    caseSummary: 'Fractured front tooth with acute nerve pain. Treated with painless root canal and restored with a natural-looking zirconia crown.'
  },
  {
    id: 'case-3',
    title: 'Permanent Missing Molar Replacement with Dental Implant',
    tag: 'Dental Implants',
    treatmentName: 'Dental Implants',
    patientAge: 42,
    duration: 'Permanent Solution',
    beforeImg: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800',
    afterImg: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=800',
    caseSummary: 'Chewing function completely restored after placing a titanium dental implant with ceramic crown.'
  }
];

export const CLINIC_ROOMS: ClinicRoom[] = [
  {
    id: 'room-1',
    title: 'Consultation & Dental Operatory 1',
    category: 'operatory',
    image: 'https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&q=80&w=1200',
    description: 'Equipped with modern ergonomic patient chair, intraoral camera, and digital diagnostics.',
    specs: ['Ergonomic Dental Chair', 'Intraoral Digital Camera', 'Digital RVG Sensor']
  },
  {
    id: 'room-2',
    title: 'Dental Operatory 2',
    category: 'operatory',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1200',
    description: 'Fully equipped for root canal treatments, crowns & bridges, extractions, and scaling.',
    specs: ['Rotary Endo Motor', 'Ultrasonic Scaler', 'Class-B Autoclaved Instruments']
  },
  {
    id: 'room-3',
    title: 'Hospital-Grade Class-B Sterilization Unit',
    category: 'sterilization',
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=1200',
    description: 'Strict multi-stage autoclave sterilization ensuring 100% sterile instruments for every patient.',
    specs: ['Class-B Vacuum Autoclave', 'Hermetically Sealed Pouches', '100% Infection Control']
  },
  {
    id: 'room-4',
    title: 'Patient Waiting Lounge & Reception Desk',
    category: 'reception',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=1200',
    description: 'Comfortable waiting area with helpful reception on Bunglow Road, Addanki.',
    specs: ['Comfortable Seating', 'Quick Registration Desk', 'Drinking Water & Wi-Fi']
  }
];

export const INITIAL_QUEUE: QueuePatient[] = [
  {
    id: 'q-1',
    bookingId: 'VDC-101',
    patientName: 'Ramesh Sundaram',
    patientPhone: '+91 98450 12384',
    age: 38,
    gender: 'Male',
    treatmentName: 'Root Canal Treatment',
    doctorName: 'Dr. Kilaru Gayathri',
    doctorId: 'dr-kilaru-gayathri',
    slotTime: '10:30 AM',
    date: 'Today',
    isUrgent: true,
    status: 'in_chair',
    chair: 'Operatory 1',
    notes: 'Severe night pain in lower molar. Single sitting RCT initiated.',
    allergies: 'None',
    paymentMode: 'Pay at Clinic Desk (Cash / UPI)'
  },
  {
    id: 'q-2',
    bookingId: 'VDC-102',
    patientName: 'Priyanka Sen',
    patientPhone: '+91 98112 56789',
    age: 23,
    gender: 'Female',
    treatmentName: 'Orthodontic Braces',
    doctorName: 'Dr. Jaganmohanarao Velaga',
    doctorId: 'dr-jaganmohanarao',
    slotTime: '11:00 AM',
    date: 'Today',
    isUrgent: false,
    status: 'checked_in',
    chair: 'Consultation Suite 1',
    notes: 'Orthodontic braces review and wire adjustment.',
    allergies: 'None',
    paymentMode: 'Pay at Clinic Desk (Cash / UPI)'
  },
  {
    id: 'q-3',
    bookingId: 'VDC-103',
    patientName: 'K. Subba Rao',
    patientPhone: '+91 97631 88902',
    age: 52,
    gender: 'Male',
    treatmentName: 'Dental Implants',
    doctorName: 'Dr. Jaganmohanarao Velaga',
    doctorId: 'dr-jaganmohanarao',
    slotTime: '11:45 AM',
    date: 'Today',
    isUrgent: false,
    status: 'booked',
    chair: 'Consultation Suite 1',
    notes: 'Missing premolar replacement evaluation.',
    paymentMode: 'Pay at Clinic Desk (Cash / UPI)'
  },
  {
    id: 'q-4',
    bookingId: 'VDC-104',
    patientName: 'Venkat Reddy',
    patientPhone: '+91 99200 44321',
    age: 29,
    gender: 'Male',
    treatmentName: 'Wisdom Tooth Extraction',
    doctorName: 'Dr. Kilaru Gayathri',
    doctorId: 'dr-kilaru-gayathri',
    slotTime: '05:30 PM',
    date: 'Today',
    isUrgent: false,
    status: 'booked',
    chair: 'Operatory 1',
    notes: 'Impacted wisdom tooth extraction consultation.',
    paymentMode: 'Pay at Clinic Desk (Cash / UPI)'
  }
];

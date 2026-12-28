/** Words for the public pages. Listings, companies, FAQs and the About page come from the database. */
export const PROMISES = [
  { icon: "free", title: "Free for applicants", text: "Applying is always free. Companies may never ask you for money." },
  { icon: "check", title: "Verified companies", text: "Our team checks every company before it can post a role." },
  { icon: "pay", title: "Pay shown up front", text: "Every listing shows the hourly pay, or says it's for school credit or unpaid." },
  { icon: "pin", title: "Close to home", text: "Roles you can reach by PATH, light rail or bus." },
] as const;

export const HOW_IT_WORKS = {
  applicants: [
    { title: "Create your profile", text: "Add your skills, your school or training program and a PDF resume. You only do it once." },
    { title: "Apply to verified roles", text: "Search by city, field and pay. Send the same resume or a tailored one for each role." },
    { title: "Track every application", text: "See each step from Applied to Offer, and know where you stand." },
  ],
  employers: [
    { title: "Create your company page", text: "Add your details and logo. We verify each company, usually within one business day." },
    { title: "Post a role", text: "Describe the role, set the hourly pay and add screening questions. Matching applicants are alerted." },
    { title: "Review and hire", text: "Compare profiles side by side, shortlist, send interview invites and make an offer." },
  ],
};

export const PROGRAMS = [
  { name: "Medical Assistant", where: "Clinics, urgent care, doctors' offices" },
  { name: "Phlebotomy", where: "Labs, hospitals, draw stations" },
  { name: "Patient Care Technician", where: "Hospitals, care homes" },
  { name: "EKG", where: "Cardiology, hospitals" },
  { name: "Medical Billing and Coding", where: "Practices, billing companies" },
  { name: "Front Desk", where: "Clinics, dental, physical therapy" },
];

export const EMPLOYER_POINTS = [
  "Reach college students, career changers and healthcare trainees in Hudson County.",
  "Compare profiles, tailored resumes and screening answers side by side.",
  "Host externs from training schools, with health and paperwork needs listed up front.",
  "Schedule interviews and message candidates in one place.",
];

export const WHY_HIRE = [
  { title: "Local by design", text: "Roles in and around Hudson County, so applicants can get to you." },
  { title: "Trained healthcare talent", text: "Medical assistants, phlebotomists, EKG and patient care technicians from local programs." },
  { title: "Simple and free to start", text: "Your first role is free. Verification usually takes one business day." },
];

export const WAVES = [
  { title: "Jersey City first", places: ["Journal Square, Jersey City", "Downtown, Jersey City", "The Heights, Jersey City", "Greenville, Jersey City", "West Side, Jersey City"] },
  { title: "Then the rest of Hudson County", places: ["Hoboken", "Bayonne", "Union City", "West New York", "North Bergen", "Secaucus", "Kearny"] },
  { title: "Then Newark, and remote roles", places: ["Newark", "Remote"] },
];

export const PLANNED_GUIDES = [
  { tag: "Resumes", title: "Writing a US resume for your first internship" },
  { tag: "Healthcare", title: "What to expect on a medical assistant externship" },
  { tag: "Interviews", title: "Ten questions local employers ask interns" },
  { tag: "Getting there", title: "Planning your commute by PATH, light rail and bus" },
  { tag: "Employers", title: "Paying interns in New Jersey: wages and the state grant" },
  { tag: "Offers", title: "How to compare two internship offers" },
];

export const CONTACT_TOPICS = ["I'm looking for an internship", "I want to hire interns", "I'm a school or training program", "Report a listing", "Something else"] as const;

export const shortPlace = (p?: string | null) => (p ?? "").replace(", Jersey City", "");

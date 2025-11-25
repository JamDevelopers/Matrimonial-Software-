import { Role } from './types';

export const APP_NAME = "Agrawal Sabha Matrimony Bio-Data Manager" ;

export const MOCK_USERS = [
  { id: '1', username: 'admin', role: Role.ADMIN, password: 'password' },
  { id: '2', username: 'manager', role: Role.MANAGER, password: 'password' },
];

// --- MASTERS ---

export const COMMITTEE_MEMBERS = [
  "Shri Ramkumar Ji", "Smt. Sarla Devi", "Shri Omprakash Ji", "Dr. A.K. Gupta", "Smt. Sunita Bansal"
];

export const BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"
];

export const GOTRAS = [
  "Garg", "Goyal", "Bansal", "Kansal", "Bindal", "Mittal", "Singhal", 
  "Jindal", "Tayal", "Tingal", "Airan", "Dharan", "Madhav", "Mangal", 
  "Kuchhal", "Bhandal", "Nangal", "Goel"
];

export const COMMUNITIES = [
  "Agrawal", "Maheshwari", "Jain", "Khandelwal", "Maharastrian", "Other"
];

export const HEIGHTS = [
  "4ft 10in", "4ft 11in", "5ft 0in", "5ft 1in", "5ft 2in", "5ft 3in", 
  "5ft 4in", "5ft 5in", "5ft 6in", "5ft 7in", "5ft 8in", "5ft 9in", 
  "5ft 10in", "5ft 11in", "6ft 0in", "6ft 1in", "6ft 2in", "6ft 3in", "6ft 4in"
];

export const WEIGHTS = [
  "40-45 kg", "45-50 kg", "50-55 kg", "55-60 kg", "60-65 kg", "65-70 kg", 
  "70-75 kg", "75-80 kg", "80-85 kg", "85-90 kg", "90+ kg"
];

export const EDUCATION_LEVELS = [
  "High School", "Diploma", "Under Graduate", "Graduate", "Post Graduate", "Masters", "Doctorate", "CA", "CS", "MBBS", "MD", "Engineer", "Architect"
];

export const INCOME_RANGES = [
  "No Income / Not Working",
  "0 - 2 Lacs", 
  "2 - 5 Lacs", 
  "5 - 10 Lacs", 
  "10 - 15 Lacs", 
  "15 - 25 Lacs", 
  "25 - 50 Lacs", 
  "50 Lacs - 1 Cr",
  "1 Cr+"
];

export const BUDGET_TYPES_OPTIONS = [
  "No Expected Budget / No Issue",
  "Specific Budget Range"
];

// Location Masters
export const COUNTRIES = [
  "India", "USA", "UK", "Canada", "Australia", "UAE", "Singapore", "Germany", "New Zealand"
];

export const STATES_INDIA = [
  "Maharashtra", "Gujarat", "Rajasthan", "Madhya Pradesh", "Delhi", "Uttar Pradesh", "Karnataka", 
  "Telangana", "Haryana", "Punjab", "West Bengal", "Tamil Nadu"
];

export const CITIES = [
  "Mumbai", "Pune", "Nasik", "Nagpur", "Aurangabad", 
  "Ahmedabad", "Surat", "Vadodara", "Rajkot", 
  "Jaipur", "Udaipur", "Jodhpur", "Kota", 
  "Indore", "Bhopal", "Gwalior", 
  "Delhi", "Noida", "Gurgaon", 
  "Bangalore", "Hyderabad", "Chennai", "Kolkata", 
  "Lucknow", "Kanpur", "Agra", "Varanasi"
];

// Design Templates
export const TEMPLATES = [
  { id: 'traditional', name: 'Traditional Pink', icon: 'fa-om', description: 'Classic Indian wedding style with religious motifs.' },
  { id: 'modern_elegant', name: 'Modern Elegant', icon: 'fa-user-tie', description: 'Clean, professional layout suitable for modern families.' },
  { id: 'floral', name: 'Floral Border', icon: 'fa-leaf', description: 'Decorative border with distinct sections.' },
];

export const THEME_COLORS = [
  "#e11d48", // Rose (Default)
  "#ea580c", // Orange (Marigold)
  "#7c3aed", // Violet
  "#be185d", // Pink
  "#b45309", // Gold/Amber
  "#0f172a", // Navy
];
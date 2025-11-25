
export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  GUEST = 'GUEST'
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female'
}

export enum Status {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  MARRIED = 'Married',
  UPDATED = 'Updated' // New status for changed profiles
}

export enum MaritalStatus {
  NEVER_MARRIED = 'Never Married',
  DIVORCEE = 'Divorcee',
  WIDOWER = 'Widower',
  SEPARATED = 'Separated'
}

export enum ManglikStatus {
  NON_MANGLIK = 'Non Manglik',
  MANGLIK = 'Manglik',
  ANSHIK_MANGLIK = 'Anshik Manglik',
  DONT_KNOW = "Don't Know"
}

export enum ProfileVisibility {
  PUBLIC = 'Public', // Auto send
  ADMIN = 'Admin', // Manual send
  EXCLUSIVE = 'Exclusive' // High privacy
}

export enum DisabilityType {
  NONE = 'None',
  VISION = 'Vision',
  HEARING_SPEECH = 'Hearing and Speech',
  LIMBS = 'Limbs',
  OTHER = 'Other'
}

export interface EducationDetail {
  degree: string;
  field: string;
  institute: string;
  year: string;
}

export interface ShareRecord {
  date: string;
  sharedWith: string; // Name or Profile ID of recipient
  sharedBy: string; // Admin username
}

export interface Location {
  country: string;
  state: string;
  city: string;
}

export interface PartnerPreference {
  ageRangeMin?: number;
  ageRangeMax?: number;
  heightMin?: string;
  heightMax?: string;
  weight?: string; // Preferred weight range
  maritalStatus?: MaritalStatus[];
  manglik?: ManglikStatus[]; // Preferred Manglik status
  education?: string[]; // Preferred Education levels
  incomeRange?: string[]; // Preferred Income (Budget)
  country?: string[];
  state?: string[];
  city?: string[];
  otherExpectations?: string;
}

export interface BioData {
  id: string;
  // Personal
  fullName: string; 
  surname: string; 
  gender: Gender;
  dob: string; 
  tob?: string; 
  pob?: string; 
  height: string; 
  weight?: string; // New field
  bloodGroup?: string; // Master
  photoUrl?: string; 
  morePhotos?: string[]; 
  
  // Community & Social
  community: string; 
  gotra: string; 
  nativePlace?: string; 
  maritalStatus: MaritalStatus; 
  kids?: 'Yes' | 'No';
  kidsStatus?: 'With Candidate' | 'Not with Candidate';
  dateOfSeparation?: string; 
  disability: DisabilityType;
  disabilityDetails?: string; 

  // Family
  fathersName: string; 
  mothersName?: string;
  grandfather?: string;
  grandmother?: string;
  siblings?: string;
  parentsLocation: Location; // Changed to object
  familyIncome?: string;
  
  // Astro
  manglik: ManglikStatus;
  horoscopeMatch: 'Must' | 'Not Necessary';

  // Education
  educationLevel: string[]; 
  graduation?: EducationDetail;
  postGraduation?: EducationDetail;
  
  // Occupation
  occupationType: 'Business' | 'Service' | 'Professional' | 'Government' | 'Not Working';
  occupationSector?: string; 
  organizationName?: string;
  joiningDate?: string;
  annualIncome: string; 
  financialYear?: string;

  // Contact & Admin
  currentLocation: Location; // Changed to object
  contactName: string;
  contactNumber: string; 
  contactEmail?: string;
  altContactNumber?: string;
  isContactVisible: boolean; 
  
  // Partner Preferences (Replaces old budget fields)
  partnerPreference: PartnerPreference;

  // Internal References
  internalReference1?: string; // Master (Committee Member)
  internalReference2?: string; // Master/Text
  internalReference3?: string; // Text (Reference of Reference)
  
  profileType: ProfileVisibility;
  createdAt: string;
  updatedAt?: string;
  status: Status;
  
  // Tracking
  sharingHistory: ShareRecord[];
  
  // Styling
  templateId?: 'traditional' | 'modern_elegant' | 'floral';
  themeColor?: string;

  // AI Generated
  summary?: string;
}

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface DashboardStats {
  totalBoys: number;
  totalGirls: number;
  divorcees: number;
  active: number;
}

export interface MasterData {
  gotras: string[];
  communities: string[];
  heights: string[];
  weights: string[];
  educationLevels: string[];
  incomeRanges: string[];
  countries: string[];
  states: string[];
  cities: string[];
  committeeMembers: string[];
  bloodGroups: string[];
}

export interface DataContextType {
  user: User | null;
  login: (username: string, role: Role) => void;
  logout: () => void;
  bioDataList: BioData[];
  addBioData: (data: BioData) => void;
  updateBioData: (data: BioData) => void;
  deleteBioData: (id: string) => void;
  getBioData: (id: string) => BioData | undefined;
  importBioData: (jsonData: any[]) => void;
  logSharing: (bioIds: string[], recipient: string) => void;
  masters: MasterData;
  addMasterItem: (category: keyof MasterData, value: string) => void;
  removeMasterItem: (category: keyof MasterData, value: string) => void;
}

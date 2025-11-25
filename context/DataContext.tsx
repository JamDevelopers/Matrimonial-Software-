
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BioData, Role, User, Status, Gender, MaritalStatus, ManglikStatus, ProfileVisibility, DisabilityType, ShareRecord, MasterData, DataContextType } from '../types';
import { 
    MOCK_USERS, 
    INCOME_RANGES, 
    HEIGHTS, 
    EDUCATION_LEVELS,
    GOTRAS,
    COMMUNITIES,
    WEIGHTS,
    COUNTRIES,
    STATES_INDIA,
    CITIES,
    COMMITTEE_MEMBERS,
    BLOOD_GROUPS
} from '../constants';

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY_DATA = 'agrawal_matrimony_data_v2'; 
const STORAGE_KEY_USER = 'agrawal_matrimony_user';
const STORAGE_KEY_MASTERS = 'agrawal_matrimony_masters';

// Mock Initial Data
const INITIAL_DATA: BioData[] = [
  {
    id: '1',
    fullName: 'Rahul',
    surname: 'Bansal',
    fathersName: 'Rajesh Bansal',
    gender: Gender.MALE,
    dob: '1995-05-15',
    height: '5ft 10in',
    weight: '75-80 kg',
    community: 'Agrawal',
    gotra: 'Bansal',
    maritalStatus: MaritalStatus.NEVER_MARRIED,
    disability: DisabilityType.NONE,
    manglik: ManglikStatus.NON_MANGLIK,
    horoscopeMatch: 'Not Necessary',
    educationLevel: ['Post Graduate', 'Engineer'],
    graduation: { degree: 'B.Tech', field: 'CS', institute: 'IIT Delhi', year: '2017' },
    postGraduation: { degree: 'MBA', field: 'Finance', institute: 'IIM Bangalore', year: '2019' },
    occupationType: 'Service',
    organizationName: 'Google India',
    annualIncome: '25 - 50 Lacs',
    parentsLocation: { country: 'India', state: 'Maharashtra', city: 'Nasik' },
    currentLocation: { country: 'India', state: 'Karnataka', city: 'Bangalore' },
    contactName: 'Rajesh Bansal',
    contactNumber: '9876543210',
    isContactVisible: true,
    profileType: ProfileVisibility.PUBLIC,
    partnerPreference: {
        incomeRange: ['10 - 15 Lacs', '15 - 25 Lacs', '25 - 50 Lacs'],
        manglik: [ManglikStatus.NON_MANGLIK],
        country: ['India', 'USA'],
        heightMin: '5ft 0in',
        heightMax: '5ft 6in'
    },
    status: Status.ACTIVE,
    createdAt: new Date().toISOString(),
    sharingHistory: [],
    templateId: 'traditional',
    themeColor: '#ea580c'
  },
  {
    id: '2',
    fullName: 'Priya',
    surname: 'Goyal',
    fathersName: 'Suresh Goyal',
    gender: Gender.FEMALE,
    dob: '1997-08-20',
    height: '5ft 4in',
    weight: '55-60 kg',
    community: 'Agrawal',
    gotra: 'Goyal',
    maritalStatus: MaritalStatus.NEVER_MARRIED,
    disability: DisabilityType.NONE,
    manglik: ManglikStatus.ANSHIK_MANGLIK,
    horoscopeMatch: 'Must',
    educationLevel: ['Graduate'],
    graduation: { degree: 'B.Com', field: 'Commerce', institute: 'Sydenham College', year: '2018' },
    occupationType: 'Business',
    occupationSector: 'Textiles',
    annualIncome: '5 - 10 Lacs',
    parentsLocation: { country: 'India', state: 'Maharashtra', city: 'Mumbai' },
    currentLocation: { country: 'India', state: 'Maharashtra', city: 'Mumbai' },
    contactName: 'Suresh Goyal',
    contactNumber: '9988776655',
    isContactVisible: false,
    profileType: ProfileVisibility.ADMIN,
    partnerPreference: {
        incomeRange: ['15 - 25 Lacs', '25 - 50 Lacs'],
        manglik: [ManglikStatus.NON_MANGLIK, ManglikStatus.ANSHIK_MANGLIK],
        state: ['Maharashtra'],
        city: ['Mumbai', 'Pune', 'Nasik']
    },
    status: Status.ACTIVE,
    createdAt: new Date().toISOString(),
    sharingHistory: [],
    templateId: 'modern_elegant',
    themeColor: '#e11d48'
  }
];

const DEFAULT_MASTERS: MasterData = {
    gotras: GOTRAS,
    communities: COMMUNITIES,
    heights: HEIGHTS,
    weights: WEIGHTS,
    educationLevels: EDUCATION_LEVELS,
    incomeRanges: INCOME_RANGES,
    countries: COUNTRIES,
    states: STATES_INDIA,
    cities: CITIES,
    committeeMembers: COMMITTEE_MEMBERS,
    bloodGroups: BLOOD_GROUPS
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [bioDataList, setBioDataList] = useState<BioData[]>([]);
  const [masters, setMasters] = useState<MasterData>(DEFAULT_MASTERS);

  // Load data on mount
  useEffect(() => {
    const storedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (storedUser) setUser(JSON.parse(storedUser));

    const storedData = localStorage.getItem(STORAGE_KEY_DATA);
    if (storedData) {
      setBioDataList(JSON.parse(storedData));
    } else {
      setBioDataList(INITIAL_DATA);
    }

    const storedMasters = localStorage.getItem(STORAGE_KEY_MASTERS);
    if (storedMasters) {
        setMasters(JSON.parse(storedMasters));
    }
  }, []);

  // Save data on change
  useEffect(() => {
    if (bioDataList.length > 0) {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(bioDataList));
    }
  }, [bioDataList]);

  // Save Masters on change
  useEffect(() => {
      localStorage.setItem(STORAGE_KEY_MASTERS, JSON.stringify(masters));
  }, [masters]);

  const login = (username: string, role: Role) => {
    const newUser = { id: Date.now().toString(), username, role };
    setUser(newUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY_USER);
  };

  const addBioData = (data: BioData) => {
    setBioDataList(prev => [data, ...prev]);
  };

  const updateBioData = (data: BioData) => {
    setBioDataList(prev => prev.map(item => {
      if (item.id === data.id) {
        const isCriticalChange = 
            item.annualIncome !== data.annualIncome || 
            item.occupationType !== data.occupationType ||
            item.maritalStatus !== data.maritalStatus;

        return {
            ...data,
            status: isCriticalChange ? Status.UPDATED : data.status,
            updatedAt: new Date().toISOString()
        };
      }
      return item;
    }));
  };

  const deleteBioData = (id: string) => {
    setBioDataList(prev => prev.filter(item => item.id !== id));
  };

  const getBioData = (id: string) => bioDataList.find(item => item.id === id);

  const importBioData = (jsonData: any[]) => {
      // Basic mapper to convert raw Excel/JSON data to BioData
      const newEntries: BioData[] = jsonData.map((row, idx) => ({
          id: Date.now().toString() + idx,
          fullName: row['Name'] || 'Unknown',
          surname: row['Surname'] || '',
          gender: row['Gender'] === 'Female' ? Gender.FEMALE : Gender.MALE,
          dob: row['DOB'] || '1990-01-01',
          height: row['Height'] || '5ft 5in',
          community: 'Agrawal',
          gotra: row['Gotra'] || '',
          maritalStatus: MaritalStatus.NEVER_MARRIED,
          disability: DisabilityType.NONE,
          manglik: ManglikStatus.DONT_KNOW,
          horoscopeMatch: 'Not Necessary',
          educationLevel: [],
          occupationType: 'Not Working',
          annualIncome: '0 - 2 Lacs',
          parentsLocation: { country: 'India', state: row['State'] || '', city: row['City'] || ''},
          currentLocation: { country: 'India', state: row['State'] || '', city: row['City'] || ''},
          contactName: 'Admin',
          contactNumber: row['Mobile'] || '',
          isContactVisible: true,
          profileType: ProfileVisibility.PUBLIC,
          partnerPreference: {},
          status: Status.ACTIVE,
          createdAt: new Date().toISOString(),
          sharingHistory: [],
          mothersName: '',
          fathersName: row['Father Name'] || ''
      }));

      setBioDataList(prev => [...newEntries, ...prev]);
      alert(`Successfully imported ${newEntries.length} profiles.`);
  };

  const logSharing = (bioIds: string[], recipient: string) => {
      const now = new Date().toISOString();
      const sharedBy = user?.username || 'Unknown';

      setBioDataList(prev => prev.map(item => {
          if (bioIds.includes(item.id)) {
              return {
                  ...item,
                  sharingHistory: [
                      { date: now, sharedWith: recipient, sharedBy },
                      ...(item.sharingHistory || [])
                  ]
              };
          }
          return item;
      }));
  };

  const addMasterItem = (category: keyof MasterData, value: string) => {
      setMasters(prev => ({
          ...prev,
          [category]: [...prev[category], value]
      }));
  };

  const removeMasterItem = (category: keyof MasterData, value: string) => {
      setMasters(prev => ({
          ...prev,
          [category]: prev[category].filter(item => item !== value)
      }));
  };

  return (
    <DataContext.Provider value={{ 
        user, login, logout, bioDataList, 
        addBioData, updateBioData, deleteBioData, getBioData,
        importBioData, logSharing,
        masters, addMasterItem, removeMasterItem
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};

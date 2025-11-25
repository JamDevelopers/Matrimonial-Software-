
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { BioData, Gender, Status, MaritalStatus, ManglikStatus, ProfileVisibility, DisabilityType, Location, PartnerPreference } from '../types';
import { TEMPLATES, THEME_COLORS } from '../constants';
import { Button } from '../components/Button';

export const BioDataForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addBioData, updateBioData, getBioData, bioDataList, masters } = useData();
  const isEdit = !!id;

  const [activeTab, setActiveTab] = useState(0);
  const [duplicateWarning, setDuplicateWarning] = useState('');
  
  const [formData, setFormData] = useState<Partial<BioData>>({
    fullName: '',
    surname: '',
    fathersName: '',
    mothersName: '',
    grandfather: '',
    grandmother: '',
    nativePlace: '',
    gender: Gender.MALE,
    dob: '',
    height: masters.heights[6], 
    weight: '',
    bloodGroup: '',
    community: 'Agrawal',
    gotra: '',
    maritalStatus: MaritalStatus.NEVER_MARRIED,
    disability: DisabilityType.NONE,
    manglik: ManglikStatus.NON_MANGLIK,
    horoscopeMatch: 'Not Necessary',
    educationLevel: [], // Multi select
    occupationType: 'Not Working',
    annualIncome: masters.incomeRanges[0],
    familyIncome: '',
    parentsLocation: { country: 'India', state: '', city: '' },
    currentLocation: { country: 'India', state: '', city: '' },
    contactName: '',
    contactNumber: '',
    isContactVisible: true,
    profileType: ProfileVisibility.PUBLIC,
    partnerPreference: {
        incomeRange: [],
        education: [],
        manglik: [],
        country: [],
        state: [],
        city: []
    },
    status: Status.ACTIVE,
    templateId: 'traditional',
    themeColor: THEME_COLORS[0],
    graduation: { degree: '', field: '', institute: '', year: '' },
    postGraduation: { degree: '', field: '', institute: '', year: '' },
    internalReference1: '',
    internalReference2: '',
    internalReference3: ''
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isEdit && id) {
      const data = getBioData(id);
      if (data) {
        setFormData(data);
        if (data.photoUrl) setPhotoPreview(data.photoUrl);
      }
    }
  }, [id, isEdit, getBioData]);

  // Duplicate Check logic
  useEffect(() => {
      if (!isEdit && formData.fullName && formData.fathersName && formData.dob) {
          const exists = bioDataList.find(b => 
              b.fullName.toLowerCase() === formData.fullName?.toLowerCase() &&
              b.fathersName.toLowerCase() === formData.fathersName?.toLowerCase() &&
              b.dob === formData.dob
          );
          if (exists) {
              setDuplicateWarning('Warning: A profile with similar Name, Father\'s Name, and DOB already exists.');
          } else {
              setDuplicateWarning('');
          }
      }
  }, [formData.fullName, formData.fathersName, formData.dob, bioDataList, isEdit]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (type: 'currentLocation' | 'parentsLocation', field: keyof Location, value: string) => {
      setFormData(prev => ({
          ...prev,
          [type]: { ...(prev[type] as Location), [field]: value }
      }));
  };

  const handlePreferenceChange = (field: keyof PartnerPreference, value: any) => {
      setFormData(prev => ({
          ...prev,
          partnerPreference: { ...prev.partnerPreference, [field]: value }
      }));
  };
  
  const toggleArrayPreference = (field: 'incomeRange' | 'education' | 'manglik' | 'country' | 'state' | 'city', value: string) => {
      const current = (formData.partnerPreference?.[field] as string[]) || [];
      let newArray;
      if (current.includes(value)) {
          newArray = current.filter(item => item !== value);
      } else {
          newArray = [...current, value];
      }
      handlePreferenceChange(field, newArray);
  };

  const handleEducationSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      if (!value) return;
      const current = formData.educationLevel || [];
      if (!current.includes(value)) {
          setFormData(prev => ({ ...prev, educationLevel: [...current, value] }));
      }
  };

  const removeEducation = (edu: string) => {
      setFormData(prev => ({ 
          ...prev, 
          educationLevel: (prev.educationLevel || []).filter(e => e !== edu) 
      }));
  };

  const handleNestedChange = (parent: 'graduation' | 'postGraduation', field: string, value: string) => {
      setFormData(prev => ({
          ...prev,
          [parent]: { ...prev[parent], [field]: value }
      }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPhotoPreview(base64);
        setFormData(prev => ({ ...prev, photoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      id: isEdit ? id! : Date.now().toString(),
      createdAt: isEdit ? formData.createdAt! : new Date().toISOString()
    } as BioData;

    if (isEdit) {
      updateBioData(finalData);
    } else {
      addBioData(finalData);
    }
    navigate('/list');
  };

  const tabs = [
    { id: 0, label: 'Personal & Astro', icon: 'fa-user-circle' },
    { id: 1, label: 'Education & Work', icon: 'fa-graduation-cap' },
    { id: 2, label: 'Family & Contact', icon: 'fa-users' },
    { id: 3, label: 'Partner Pref', icon: 'fa-heart' },
    { id: 4, label: 'Design', icon: 'fa-paint-brush' },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
            <Button variant="ghost" onClick={() => navigate('/list')} className="!px-2">
            <i className="fas fa-arrow-left"></i>
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">{isEdit ? 'Edit Profile' : 'New Profile'}</h1>
        </div>
        {duplicateWarning && <div className="text-red-600 text-sm font-bold bg-red-50 px-3 py-1 rounded">{duplicateWarning}</div>}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-t-xl border-b border-slate-200 flex overflow-x-auto">
          {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-4 text-sm font-medium flex items-center justify-center space-x-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50/50' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                  <i className={`fas ${tab.icon}`}></i>
                  <span>{tab.label}</span>
              </button>
          ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-b-xl shadow-sm border border-slate-200 p-6 md:p-8">
        
        {/* Step 1: Personal */}
        {activeTab === 0 && (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                        <input required name="fullName" value={formData.fullName} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Surname *</label>
                        <input required name="surname" value={formData.surname} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Native Place</label>
                        <input name="nativePlace" value={formData.nativePlace} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth *</label>
                        <input required type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Time of Birth</label>
                        <input type="time" name="tob" value={formData.tob} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Gender *</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                            {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Height *</label>
                        <select name="height" value={formData.height} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                            {masters.heights.map(h => <option key={h} value={h}>{h}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Weight</label>
                        <select name="weight" value={formData.weight} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                            <option value="">Select Weight</option>
                            {masters.weights.map(w => <option key={w} value={w}>{w}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Blood Group</label>
                        <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                            <option value="">Select</option>
                            {masters.bloodGroups.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Photo Upload</label>
                         <div className="flex items-center space-x-3">
                             {photoPreview && <img src={photoPreview} alt="Preview" className="w-10 h-10 rounded-full object-cover" />}
                             <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm text-slate-500" />
                         </div>
                    </div>
                </div>

                <div className="border-t pt-6">
                    <h3 className="font-semibold text-slate-800 mb-4">Astro & Community</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Community *</label>
                            <select name="community" value={formData.community} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                                {masters.communities.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Gotra *</label>
                            <select name="gotra" value={formData.gotra} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                                <option value="">Select Gotra</option>
                                {masters.gotras.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Manglik Status</label>
                            <select name="manglik" value={formData.manglik} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                                {Object.values(ManglikStatus).map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Step 2: Education & Work */}
        {activeTab === 1 && (
            <div className="space-y-8">
                <div>
                    <h3 className="font-semibold text-slate-800 mb-4 pb-2 border-b">Education Details</h3>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Education Levels (Multi-select) *</label>
                        <select onChange={handleEducationSelect} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none mb-2">
                            <option value="">Add Education Level</option>
                            {masters.educationLevels.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                        <div className="flex flex-wrap gap-2">
                            {formData.educationLevel?.map(edu => (
                                <span key={edu} className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm flex items-center">
                                    {edu}
                                    <button type="button" onClick={() => removeEducation(edu)} className="ml-2 hover:text-pink-900">
                                        <i className="fas fa-times"></i>
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
                         <h4 className="text-sm font-bold uppercase text-slate-500">Graduation</h4>
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <input placeholder="Degree (e.g. B.Tech)" value={formData.graduation?.degree} onChange={e => handleNestedChange('graduation', 'degree', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                            <input placeholder="Field (e.g. CS)" value={formData.graduation?.field} onChange={e => handleNestedChange('graduation', 'field', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                            <input placeholder="Institute" value={formData.graduation?.institute} onChange={e => handleNestedChange('graduation', 'institute', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                            <input placeholder="Year" value={formData.graduation?.year} onChange={e => handleNestedChange('graduation', 'year', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                         </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4 mt-4">
                         <h4 className="text-sm font-bold uppercase text-slate-500">Post Graduation (Optional)</h4>
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <input placeholder="Degree (e.g. MBA)" value={formData.postGraduation?.degree} onChange={e => handleNestedChange('postGraduation', 'degree', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                            <input placeholder="Field" value={formData.postGraduation?.field} onChange={e => handleNestedChange('postGraduation', 'field', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                            <input placeholder="Institute" value={formData.postGraduation?.institute} onChange={e => handleNestedChange('postGraduation', 'institute', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                            <input placeholder="Year" value={formData.postGraduation?.year} onChange={e => handleNestedChange('postGraduation', 'year', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" />
                         </div>
                    </div>
                </div>

                <div>
                    <h3 className="font-semibold text-slate-800 mb-4 pb-2 border-b">Occupation & Income</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Occupation Type</label>
                            <select name="occupationType" value={formData.occupationType} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                                <option value="Business">Business</option>
                                <option value="Service">Service</option>
                                <option value="Professional">Professional</option>
                                <option value="Government">Government</option>
                                <option value="Not Working">Not Working</option>
                            </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                             <input name="organizationName" value={formData.organizationName} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Annual Income *</label>
                             <select name="annualIncome" value={formData.annualIncome} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                                 {masters.incomeRanges.map(r => <option key={r} value={r}>{r}</option>)}
                             </select>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Step 3: Family & Contact */}
        {activeTab === 2 && (
            <div className="space-y-6">
                <div>
                     <h3 className="font-semibold text-slate-800 mb-4 pb-2 border-b">Family Background</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Father's Name *</label>
                            <input required name="fathersName" value={formData.fathersName} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Mother's Name</label>
                            <input name="mothersName" value={formData.mothersName} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Grandfather</label>
                            <input name="grandfather" value={formData.grandfather} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Grandmother</label>
                            <input name="grandmother" value={formData.grandmother} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                     </div>
                     
                     <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Parent's Location *</label>
                        <div className="grid grid-cols-3 gap-3">
                             <select 
                                value={formData.parentsLocation?.country} 
                                onChange={e => handleLocationChange('parentsLocation', 'country', e.target.value)} 
                                className="w-full px-3 py-2 border rounded"
                             >
                                 <option value="">Country</option>
                                 {masters.countries.map(c => <option key={c} value={c}>{c}</option>)}
                             </select>
                             <select 
                                value={formData.parentsLocation?.state} 
                                onChange={e => handleLocationChange('parentsLocation', 'state', e.target.value)} 
                                className="w-full px-3 py-2 border rounded"
                             >
                                 <option value="">State</option>
                                 {masters.states.map(s => <option key={s} value={s}>{s}</option>)}
                             </select>
                             <select 
                                value={formData.parentsLocation?.city} 
                                onChange={e => handleLocationChange('parentsLocation', 'city', e.target.value)} 
                                className="w-full px-3 py-2 border rounded"
                             >
                                 <option value="">City</option>
                                 {masters.cities.map(c => <option key={c} value={c}>{c}</option>)}
                             </select>
                        </div>
                     </div>

                     <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Family Income</label>
                        <input name="familyIncome" value={formData.familyIncome} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" placeholder="Approx value or range" />
                    </div>
                </div>

                <div>
                     <h3 className="font-semibold text-slate-800 mb-4 pb-2 border-b">Internal References</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">1st Reference (Committee)</label>
                            <select name="internalReference1" value={formData.internalReference1} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg">
                                <option value="">Select Member</option>
                                {masters.committeeMembers.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                         </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">2nd Reference</label>
                            <input name="internalReference2" value={formData.internalReference2} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" placeholder="Any" />
                         </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">3rd Reference</label>
                            <input name="internalReference3" value={formData.internalReference3} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" placeholder="Reference of Reference" />
                         </div>
                     </div>
                </div>
                
                <div>
                     <h3 className="font-semibold text-slate-800 mb-4 pb-2 border-b">Contact Details</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Contact Person Name</label>
                            <input required name="contactName" value={formData.contactName} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp Number *</label>
                            <input required name="contactNumber" value={formData.contactNumber} onChange={handleChange} type="tel" className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                     </div>
                     <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Current Location (Candidate) *</label>
                        <div className="grid grid-cols-3 gap-3">
                             <select 
                                value={formData.currentLocation?.country} 
                                onChange={e => handleLocationChange('currentLocation', 'country', e.target.value)} 
                                className="w-full px-3 py-2 border rounded"
                             >
                                 <option value="">Country</option>
                                 {masters.countries.map(c => <option key={c} value={c}>{c}</option>)}
                             </select>
                             <select 
                                value={formData.currentLocation?.state} 
                                onChange={e => handleLocationChange('currentLocation', 'state', e.target.value)} 
                                className="w-full px-3 py-2 border rounded"
                             >
                                 <option value="">State</option>
                                 {masters.states.map(s => <option key={s} value={s}>{s}</option>)}
                             </select>
                             <select 
                                value={formData.currentLocation?.city} 
                                onChange={e => handleLocationChange('currentLocation', 'city', e.target.value)} 
                                className="w-full px-3 py-2 border rounded"
                             >
                                 <option value="">City</option>
                                 {masters.cities.map(c => <option key={c} value={c}>{c}</option>)}
                             </select>
                        </div>
                     </div>
                     <div className="mt-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Profile Visibility</label>
                            <select name="profileType" value={formData.profileType} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg">
                                {Object.values(ProfileVisibility).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                    </div>
                </div>
            </div>
        )}

        {/* Step 4: Partner Preference (New Tab) */}
        {activeTab === 3 && (
            <div className="space-y-6">
                 <h3 className="font-semibold text-slate-800 mb-4 pb-2 border-b">Preferred Partner Profile</h3>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Physical */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Height</label>
                        <div className="flex gap-2">
                             <select value={formData.partnerPreference?.heightMin} onChange={e => handlePreferenceChange('heightMin', e.target.value)} className="w-full border rounded px-3 py-2">
                                <option value="">Min Height</option>
                                {masters.heights.map(h => <option key={h} value={h}>{h}</option>)}
                             </select>
                             <select value={formData.partnerPreference?.heightMax} onChange={e => handlePreferenceChange('heightMax', e.target.value)} className="w-full border rounded px-3 py-2">
                                <option value="">Max Height</option>
                                {masters.heights.map(h => <option key={h} value={h}>{h}</option>)}
                             </select>
                        </div>
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Weight</label>
                         <select value={formData.partnerPreference?.weight} onChange={e => handlePreferenceChange('weight', e.target.value)} className="w-full border rounded px-3 py-2">
                             <option value="">Any</option>
                             {masters.weights.map(w => <option key={w} value={w}>{w}</option>)}
                         </select>
                    </div>

                    {/* Location Pref */}
                    <div className="col-span-full">
                         <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Location (Multi-Select)</label>
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             <div>
                                <span className="text-xs text-slate-500 block mb-1">Countries</span>
                                <div className="h-32 border rounded overflow-y-auto p-2">
                                    {masters.countries.map(c => (
                                        <label key={c} className="flex items-center space-x-2 text-sm py-1">
                                            <input 
                                                type="checkbox" 
                                                checked={formData.partnerPreference?.country?.includes(c) || false}
                                                onChange={() => toggleArrayPreference('country', c)}
                                            />
                                            <span>{c}</span>
                                        </label>
                                    ))}
                                </div>
                             </div>
                             <div>
                                <span className="text-xs text-slate-500 block mb-1">States</span>
                                <div className="h-32 border rounded overflow-y-auto p-2">
                                    {masters.states.map(s => (
                                        <label key={s} className="flex items-center space-x-2 text-sm py-1">
                                            <input 
                                                type="checkbox" 
                                                checked={formData.partnerPreference?.state?.includes(s) || false}
                                                onChange={() => toggleArrayPreference('state', s)}
                                            />
                                            <span>{s}</span>
                                        </label>
                                    ))}
                                </div>
                             </div>
                             <div>
                                <span className="text-xs text-slate-500 block mb-1">Cities</span>
                                <div className="h-32 border rounded overflow-y-auto p-2">
                                    {masters.cities.map(c => (
                                        <label key={c} className="flex items-center space-x-2 text-sm py-1">
                                            <input 
                                                type="checkbox" 
                                                checked={formData.partnerPreference?.city?.includes(c) || false}
                                                onChange={() => toggleArrayPreference('city', c)}
                                            />
                                            <span>{c}</span>
                                        </label>
                                    ))}
                                </div>
                             </div>
                         </div>
                    </div>

                    {/* Income (Budget) */}
                    <div className="col-span-full">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Income/Budget (Multi-Select)</label>
                         <div className="flex flex-wrap gap-2">
                            {masters.incomeRanges.map(range => (
                                <button
                                    key={range}
                                    type="button"
                                    onClick={() => toggleArrayPreference('incomeRange', range)}
                                    className={`px-3 py-1 rounded-full text-sm border ${
                                        formData.partnerPreference?.incomeRange?.includes(range) 
                                        ? 'bg-pink-600 text-white border-pink-600' 
                                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                                    }`}
                                >
                                    {range}
                                </button>
                            ))}
                         </div>
                    </div>

                    {/* Education Pref */}
                    <div className="col-span-full">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Education (Multi-Select)</label>
                        <select onChange={(e) => {
                            if(e.target.value) toggleArrayPreference('education', e.target.value);
                        }} className="w-full border rounded px-3 py-2 mb-2">
                            <option value="">Select Education Levels to Add</option>
                            {masters.educationLevels.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                        <div className="flex flex-wrap gap-2">
                            {formData.partnerPreference?.education?.map(edu => (
                                <span key={edu} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm flex items-center">
                                    {edu}
                                    <button type="button" onClick={() => toggleArrayPreference('education', edu)} className="ml-2 hover:text-indigo-900">
                                        &times;
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Manglik Pref */}
                    <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Manglik Preference</label>
                         <div className="flex flex-col space-y-2">
                             {Object.values(ManglikStatus).map(m => (
                                 <label key={m} className="flex items-center space-x-2">
                                     <input 
                                        type="checkbox" 
                                        checked={formData.partnerPreference?.manglik?.includes(m) || false}
                                        onChange={() => toggleArrayPreference('manglik', m)}
                                     />
                                     <span className="text-sm">{m}</span>
                                 </label>
                             ))}
                         </div>
                    </div>

                    <div className="col-span-full">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Other Expectations</label>
                        <textarea 
                            rows={3} 
                            className="w-full border rounded px-3 py-2" 
                            placeholder="Any other specific requirements..."
                            value={formData.partnerPreference?.otherExpectations}
                            onChange={e => handlePreferenceChange('otherExpectations', e.target.value)}
                        />
                    </div>

                 </div>
            </div>
        )}

        {/* Step 5: Design (Moved to ID 4) */}
        {activeTab === 4 && (
            <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">
              <i className="fas fa-paint-roller mr-2 text-pink-500"></i>Choose Bio-Data Style
            </h2>
            
            <div className="mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {TEMPLATES.map(t => (
                  <div 
                    key={t.id}
                    onClick={() => setFormData(prev => ({ ...prev, templateId: t.id as any }))}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center text-center transition-all ${
                      formData.templateId === t.id 
                        ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-200' 
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-full mb-3 flex items-center justify-center text-xl ${
                      formData.templateId === t.id ? 'bg-pink-200 text-pink-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <i className={`fas ${t.icon}`}></i>
                    </div>
                    <h3 className={`font-semibold ${formData.templateId === t.id ? 'text-pink-900' : 'text-slate-900'}`}>
                      {t.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">{t.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Primary Color Theme</label>
              <div className="flex flex-wrap gap-3">
                {THEME_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, themeColor: color }))}
                    className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 flex items-center justify-center ${
                      formData.themeColor === color ? 'border-slate-800 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  >
                    {formData.themeColor === color && <i className="fas fa-check text-white drop-shadow-md"></i>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
           {activeTab > 0 ? (
               <Button type="button" variant="secondary" onClick={() => setActiveTab(p => p - 1)}>Previous</Button>
           ) : <div></div>}
           
           <div className="space-x-4">
               {activeTab < tabs.length - 1 ? (
                   <Button type="button" onClick={() => setActiveTab(p => p + 1)}>Next Step</Button>
               ) : (
                   <Button type="submit" variant="primary">Save & Finish</Button>
               )}
           </div>
        </div>
      </form>
    </div>
  );
};

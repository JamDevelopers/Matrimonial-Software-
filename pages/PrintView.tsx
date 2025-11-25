import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { BioData } from '../types';

interface TemplateProps {
  bio: BioData;
  color: string;
}

const renderLocation = (loc?: {city?: string, state?: string, country?: string}) => {
    if (!loc) return '-';
    return [loc.city, loc.state, loc.country].filter(Boolean).join(', ');
};

// --- TEMPLATE 1: TRADITIONAL PINK (Om Symbol, Classic Table) ---
const TraditionalTemplate: React.FC<TemplateProps> = ({ bio, color }) => {
  return (
    <div className="h-full min-h-[297mm] p-8 border-4 border-double" style={{ borderColor: color }}>
        <div className="text-center mb-6">
            <div className="text-4xl text-orange-500 mb-2">ॐ</div>
            <h1 className="text-4xl font-bold font-serif uppercase tracking-wider text-slate-800 mb-2">Bio-Data</h1>
            <h2 className="text-2xl font-bold" style={{ color: color }}>{bio.fullName} {bio.surname}</h2>
        </div>

        <div className="flex justify-center mb-6">
            {bio.photoUrl ? (
                <img src={bio.photoUrl} alt="Profile" className="w-40 h-40 object-cover rounded-lg border-2 shadow-md p-1 bg-white" style={{ borderColor: color }} />
            ) : (
                <div className="w-32 h-40 bg-slate-100 flex items-center justify-center border text-slate-400">Photo</div>
            )}
        </div>

        <div className="space-y-6 px-4">
             {/* Personal Details */}
             <div>
                <h3 className="text-center text-white font-bold py-1 uppercase tracking-widest text-sm mb-4" style={{ backgroundColor: color }}>Personal Details</h3>
                <div className="grid grid-cols-2 gap-y-2 text-sm px-4">
                    <div className="font-bold text-slate-600">Date of Birth</div><div>{new Date(bio.dob).toLocaleDateString()}</div>
                    <div className="font-bold text-slate-600">Time of Birth</div><div>{bio.tob || '-'}</div>
                    <div className="font-bold text-slate-600">Place of Birth</div><div>{bio.pob || '-'}</div>
                    <div className="font-bold text-slate-600">Height / Weight</div><div>{bio.height} / {bio.weight || '-'}</div>
                    <div className="font-bold text-slate-600">Complexion</div><div>Fair</div>
                    <div className="font-bold text-slate-600">Gotra</div><div>{bio.gotra}</div>
                    <div className="font-bold text-slate-600">Manglik</div><div>{bio.manglik}</div>
                </div>
             </div>

             {/* Education & Occupation */}
             <div>
                <h3 className="text-center text-white font-bold py-1 uppercase tracking-widest text-sm mb-4" style={{ backgroundColor: color }}>Education & Occupation</h3>
                <div className="grid grid-cols-2 gap-y-2 text-sm px-4">
                    <div className="font-bold text-slate-600">Education</div><div>{bio.educationLevel.join(', ')}</div>
                    {bio.graduation?.degree && (
                         <><div className="font-bold text-slate-600">Graduation</div><div>{bio.graduation.degree} ({bio.graduation.field})</div></>
                    )}
                     {bio.postGraduation?.degree && (
                         <><div className="font-bold text-slate-600">Post Grad</div><div>{bio.postGraduation.degree}</div></>
                    )}
                    <div className="font-bold text-slate-600">Occupation</div><div>{bio.occupationType}</div>
                    {bio.organizationName && (
                        <><div className="font-bold text-slate-600">Organization</div><div>{bio.organizationName}</div></>
                    )}
                    <div className="font-bold text-slate-600">Income</div><div>{bio.annualIncome} P.A.</div>
                </div>
             </div>

             {/* Family Details */}
             <div>
                <h3 className="text-center text-white font-bold py-1 uppercase tracking-widest text-sm mb-4" style={{ backgroundColor: color }}>Family Background</h3>
                <div className="grid grid-cols-2 gap-y-2 text-sm px-4">
                    <div className="font-bold text-slate-600">Father</div><div>{bio.fathersName}</div>
                    <div className="font-bold text-slate-600">Mother</div><div>{bio.mothersName || '-'}</div>
                    <div className="font-bold text-slate-600">Grandparents</div><div>{bio.grandfather || ''}, {bio.grandmother || ''}</div>
                    <div className="font-bold text-slate-600">Siblings</div><div className="whitespace-pre-wrap">{bio.siblings || 'None'}</div>
                    <div className="font-bold text-slate-600">Native Place</div><div>{bio.nativePlace || '-'}</div>
                    <div className="font-bold text-slate-600">Family Location</div><div>{renderLocation(bio.parentsLocation)}</div>
                </div>
             </div>
             
             {/* Partner Expectation */}
             <div>
                <h3 className="text-center text-white font-bold py-1 uppercase tracking-widest text-sm mb-4" style={{ backgroundColor: color }}>Partner Preference</h3>
                <div className="grid grid-cols-2 gap-y-2 text-sm px-4">
                     {bio.partnerPreference?.incomeRange?.length ? (
                         <><div className="font-bold text-slate-600">Income/Budget</div><div>{bio.partnerPreference.incomeRange.join(', ')}</div></>
                     ) : null}
                     {bio.partnerPreference?.education?.length ? (
                         <><div className="font-bold text-slate-600">Education</div><div>{bio.partnerPreference.education.join(', ')}</div></>
                     ) : null}
                     {bio.partnerPreference?.city?.length ? (
                         <><div className="font-bold text-slate-600">Preferred Cities</div><div>{bio.partnerPreference.city.join(', ')}</div></>
                     ) : null}
                     {bio.partnerPreference?.manglik?.length ? (
                         <><div className="font-bold text-slate-600">Manglik</div><div>{bio.partnerPreference.manglik.join(', ')}</div></>
                     ) : null}
                </div>
             </div>

             {/* Contact */}
             {bio.isContactVisible && (
                 <div>
                    <h3 className="text-center text-white font-bold py-1 uppercase tracking-widest text-sm mb-4" style={{ backgroundColor: color }}>Contact Details</h3>
                    <div className="text-center text-sm font-medium">
                        <p>Contact Person: {bio.contactName}</p>
                        <p className="mt-1 text-lg" style={{ color: color }}>Mobile: {bio.contactNumber}</p>
                        <p className="text-xs text-slate-500 mt-2">Location: {renderLocation(bio.currentLocation)}</p>
                    </div>
                 </div>
             )}
        </div>
    </div>
  );
};

// --- TEMPLATE 2: MODERN ELEGANT (Sidebar Layout) ---
const ModernElegantTemplate: React.FC<TemplateProps> = ({ bio, color }) => {
    return (
        <div className="h-full min-h-[297mm] flex">
            {/* Sidebar */}
            <div className="w-[35%] text-white p-8 flex flex-col items-center text-center" style={{ backgroundColor: color }}>
                {bio.photoUrl ? (
                    <img src={bio.photoUrl} alt="Profile" className="w-40 h-40 rounded-full object-cover border-4 border-white/30 shadow-lg mb-6" />
                ) : (
                    <div className="w-40 h-40 rounded-full border-4 border-white/30 bg-white/10 flex items-center justify-center mb-6 text-4xl">
                        {bio.fullName.charAt(0)}
                    </div>
                )}
                
                <h2 className="text-2xl font-bold">{bio.fullName}</h2>
                <h3 className="text-xl opacity-90 mb-8">{bio.surname}</h3>

                <div className="w-full space-y-6 text-left text-sm opacity-90">
                    <div className="border-t border-white/20 pt-4">
                        <p className="font-bold uppercase text-xs mb-1 opacity-70">Date of Birth</p>
                        <p>{new Date(bio.dob).toLocaleDateString()}</p>
                    </div>
                    <div>
                        <p className="font-bold uppercase text-xs mb-1 opacity-70">Height / Weight</p>
                        <p>{bio.height} / {bio.weight || '-'}</p>
                    </div>
                    <div>
                        <p className="font-bold uppercase text-xs mb-1 opacity-70">Gotra</p>
                        <p>{bio.gotra}</p>
                    </div>
                    <div>
                         <p className="font-bold uppercase text-xs mb-1 opacity-70">Location</p>
                         <p>{renderLocation(bio.currentLocation)}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/20">
                         <p className="font-bold uppercase text-xs mb-1 opacity-70">Contact</p>
                         <p className="text-lg font-bold">{bio.contactNumber}</p>
                         <p className="text-xs">{bio.contactName}</p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="w-[65%] p-10 bg-white">
                <div className="border-b pb-4 mb-8" style={{ borderColor: color }}>
                    <h1 className="text-3xl font-light uppercase tracking-widest text-slate-800">Matrimonial Resume</h1>
                </div>

                <div className="space-y-8">
                    <section>
                        <h3 className="text-lg font-bold uppercase tracking-widest mb-4 flex items-center" style={{ color: color }}>
                            <i className="fas fa-graduation-cap mr-3"></i> Education & Career
                        </h3>
                        <div className="text-sm text-slate-600 space-y-2">
                             <div className="grid grid-cols-3">
                                 <span className="font-bold text-slate-800">Qualification</span>
                                 <span className="col-span-2">{bio.educationLevel.join(', ')}</span>
                             </div>
                             {bio.graduation?.degree && (
                                <div className="grid grid-cols-3">
                                    <span className="font-bold text-slate-800">Graduation</span>
                                    <span className="col-span-2">{bio.graduation.degree} from {bio.graduation.institute}</span>
                                </div>
                             )}
                             <div className="grid grid-cols-3">
                                 <span className="font-bold text-slate-800">Occupation</span>
                                 <span className="col-span-2">{bio.occupationType} - {bio.organizationName}</span>
                             </div>
                              <div className="grid grid-cols-3">
                                 <span className="font-bold text-slate-800">Income</span>
                                 <span className="col-span-2 font-semibold text-emerald-600">{bio.annualIncome}</span>
                             </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-bold uppercase tracking-widest mb-4 flex items-center" style={{ color: color }}>
                            <i className="fas fa-users mr-3"></i> Family Details
                        </h3>
                         <div className="text-sm text-slate-600 space-y-2">
                             <div className="grid grid-cols-3">
                                 <span className="font-bold text-slate-800">Parents</span>
                                 <span className="col-span-2">{bio.fathersName} & {bio.mothersName}</span>
                             </div>
                             <div className="grid grid-cols-3">
                                 <span className="font-bold text-slate-800">Grandparents</span>
                                 <span className="col-span-2">{bio.grandfather} & {bio.grandmother}</span>
                             </div>
                              <div className="grid grid-cols-3">
                                 <span className="font-bold text-slate-800">Location</span>
                                 <span className="col-span-2">{renderLocation(bio.parentsLocation)}</span>
                             </div>
                             <div className="mt-2 p-3 bg-slate-50 rounded text-slate-500 italic">
                                 "{bio.siblings || 'No siblings details'}"
                             </div>
                        </div>
                    </section>
                    
                    <section>
                        <h3 className="text-lg font-bold uppercase tracking-widest mb-4 flex items-center" style={{ color: color }}>
                            <i className="fas fa-heart mr-3"></i> Preferences
                        </h3>
                         <div className="text-sm text-slate-600 space-y-2">
                             {bio.partnerPreference?.incomeRange && (
                                 <div className="grid grid-cols-3">
                                     <span className="font-bold text-slate-800">Budget</span>
                                     <span className="col-span-2">{bio.partnerPreference.incomeRange.join(', ')}</span>
                                 </div>
                             )}
                              {bio.partnerPreference?.state && (
                                 <div className="grid grid-cols-3">
                                     <span className="font-bold text-slate-800">Preferred State</span>
                                     <span className="col-span-2">{bio.partnerPreference.state.join(', ')}</span>
                                 </div>
                             )}
                             {bio.partnerPreference?.otherExpectations && (
                                 <div className="mt-2 text-slate-500 italic">
                                     "{bio.partnerPreference.otherExpectations}"
                                 </div>
                             )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

export const PrintView: React.FC = () => {
  const { id } = useParams();
  const { getBioData } = useData();
  const navigate = useNavigate();
  const bio = getBioData(id!);

  useEffect(() => {
    if (bio) {
        setTimeout(() => window.print(), 800);
    }
  }, [bio]);

  if (!bio) return <div>Loading...</div>;

  const templateId = bio.templateId || 'traditional';
  const themeColor = bio.themeColor || '#e11d48';

  return (
    <div className="min-h-screen bg-slate-800 p-8 flex justify-center overflow-auto">
      <button onClick={() => navigate(-1)} className="fixed top-6 left-6 bg-white px-4 py-2 rounded-full shadow-lg no-print z-50">
        <i className="fas fa-arrow-left mr-2"></i> Back
      </button>
      <div className="bg-white w-[210mm] min-h-[297mm] shadow-2xl mx-auto print:w-full print:shadow-none">
        {templateId === 'modern_elegant' ? (
            <ModernElegantTemplate bio={bio} color={themeColor} />
        ) : (
            <TraditionalTemplate bio={bio} color={themeColor} />
        )}
      </div>
    </div>
  );
};
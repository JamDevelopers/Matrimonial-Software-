
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';
import { 
    Gender, MaritalStatus, ManglikStatus, BioData 
} from '../types';

export const MatchMaking: React.FC = () => {
    const { bioDataList, logSharing, masters } = useData();
    
    // Filters State
    const [filters, setFilters] = useState({
        gender: '' as Gender | '',
        minHeight: '',
        maxHeight: '',
        weights: [] as string[],
        manglik: [] as ManglikStatus[],
        maritalStatus: [] as MaritalStatus[],
        country: '',
        state: '',
        city: '',
        education: [] as string[],
        income: [] as string[]
    });

    // Selection State
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [shareRecipient, setShareRecipient] = useState('');

    // Height Parsing Helper
    const parseHeight = (h: string): number => {
        if (!h) return 0;
        const match = h.match(/(\d+)ft (\d+)in/);
        if (!match) return 0;
        return parseInt(match[1]) * 12 + parseInt(match[2]);
    };

    // Derived Logic: Filter Data
    const filteredData = useMemo(() => {
        return bioDataList.filter(item => {
            // Gender
            if (filters.gender && item.gender !== filters.gender) return false;

            // Location
            if (filters.country && item.currentLocation?.country !== filters.country) return false;
            if (filters.state && item.currentLocation?.state !== filters.state) return false;
            if (filters.city && item.currentLocation?.city !== filters.city) return false;

            // Manglik
            if (filters.manglik.length > 0 && !filters.manglik.includes(item.manglik)) return false;

            // Marital
            if (filters.maritalStatus.length > 0 && !filters.maritalStatus.includes(item.maritalStatus)) return false;

            // Income (Budget)
            if (filters.income.length > 0 && !filters.income.includes(item.annualIncome)) return false;

            // Education
            if (filters.education.length > 0) {
                // Check if profile has AT LEAST ONE of the selected educations
                const hasMatch = item.educationLevel.some(edu => filters.education.includes(edu));
                if (!hasMatch) return false;
            }

            // Weight
            if (filters.weights.length > 0 && item.weight && !filters.weights.includes(item.weight)) return false;

            // Height Range
            const itemHeightVal = parseHeight(item.height);
            const minH = parseHeight(filters.minHeight);
            const maxH = parseHeight(filters.maxHeight);

            if (minH > 0 && itemHeightVal < minH) return false;
            if (maxH > 0 && itemHeightVal > maxH) return false;

            return true;
        });
    }, [bioDataList, filters]);

    // Handlers
    const handleFilterChange = (field: string, value: any) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const toggleArrayFilter = (field: 'manglik' | 'maritalStatus' | 'education' | 'income' | 'weights', value: string) => {
        setFilters(prev => {
            const current = prev[field] as string[];
            if (current.includes(value)) {
                return { ...prev, [field]: current.filter(v => v !== value) };
            } else {
                return { ...prev, [field]: [...current, value] };
            }
        });
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(new Set(filteredData.map(d => d.id)));
        } else {
            setSelectedIds(new Set());
        }
    };

    const toggleSelection = (id: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const handleShareSubmit = () => {
        if (!shareRecipient) return alert("Please enter recipient details");
        logSharing(Array.from(selectedIds), shareRecipient);
        setIsShareModalOpen(false);
        setSelectedIds(new Set());
        setShareRecipient('');
        alert(`Shared ${selectedIds.size} profiles with ${shareRecipient}`);
    };

    return (
        <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-80px)]">
            {/* Sidebar Filters */}
            <div className="w-full md:w-80 bg-white rounded-xl shadow-sm border border-slate-200 overflow-y-auto p-4 shrink-0">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold text-slate-800">Match Criteria</h2>
                    <button 
                        onClick={() => setFilters({
                            gender: '', minHeight: '', maxHeight: '', weights: [], manglik: [], 
                            maritalStatus: [], country: '', state: '', city: '', education: [], income: []
                        })}
                        className="text-xs text-blue-600 hover:underline"
                    >
                        Reset
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Gender */}
                    <div>
                        <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Gender</label>
                        <select 
                            value={filters.gender} 
                            onChange={e => handleFilterChange('gender', e.target.value)}
                            className="w-full border rounded px-3 py-2 text-sm"
                        >
                            <option value="">Any</option>
                            <option value={Gender.MALE}>Male</option>
                            <option value={Gender.FEMALE}>Female</option>
                        </select>
                    </div>

                    {/* Marital Status */}
                    <div>
                         <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Marital Status</label>
                         <div className="space-y-1">
                             {Object.values(MaritalStatus).map(s => (
                                 <label key={s} className="flex items-center space-x-2 text-sm">
                                     <input 
                                        type="checkbox" 
                                        checked={filters.maritalStatus.includes(s)}
                                        onChange={() => toggleArrayFilter('maritalStatus', s)}
                                        className="rounded text-pink-600 focus:ring-pink-500"
                                     />
                                     <span>{s}</span>
                                 </label>
                             ))}
                         </div>
                    </div>

                    {/* Height Range */}
                    <div>
                        <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Height Range</label>
                        <div className="grid grid-cols-2 gap-2">
                             <select 
                                value={filters.minHeight} 
                                onChange={e => handleFilterChange('minHeight', e.target.value)}
                                className="w-full border rounded px-2 py-2 text-sm"
                             >
                                <option value="">Min</option>
                                {masters.heights.map(h => <option key={h} value={h}>{h}</option>)}
                             </select>
                             <select 
                                value={filters.maxHeight} 
                                onChange={e => handleFilterChange('maxHeight', e.target.value)}
                                className="w-full border rounded px-2 py-2 text-sm"
                             >
                                <option value="">Max</option>
                                {masters.heights.map(h => <option key={h} value={h}>{h}</option>)}
                             </select>
                        </div>
                    </div>

                    {/* Weight */}
                    <div>
                         <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Weight</label>
                         <div className="h-24 overflow-y-auto border rounded p-2 text-sm space-y-1">
                             {masters.weights.map(w => (
                                 <label key={w} className="flex items-center space-x-2">
                                     <input 
                                        type="checkbox"
                                        checked={filters.weights.includes(w)}
                                        onChange={() => toggleArrayFilter('weights', w)}
                                     />
                                     <span>{w}</span>
                                 </label>
                             ))}
                         </div>
                    </div>

                    {/* Location */}
                    <div>
                        <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Location</label>
                        <div className="space-y-2">
                            <select value={filters.country} onChange={e => handleFilterChange('country', e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                                <option value="">All Countries</option>
                                {masters.countries.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <select value={filters.state} onChange={e => handleFilterChange('state', e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                                <option value="">All States</option>
                                {masters.states.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <select value={filters.city} onChange={e => handleFilterChange('city', e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                                <option value="">All Cities</option>
                                {masters.cities.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Manglik */}
                    <div>
                         <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Manglik Status</label>
                         <div className="space-y-1">
                             {Object.values(ManglikStatus).map(s => (
                                 <label key={s} className="flex items-center space-x-2 text-sm">
                                     <input 
                                        type="checkbox" 
                                        checked={filters.manglik.includes(s)}
                                        onChange={() => toggleArrayFilter('manglik', s)}
                                        className="rounded text-pink-600 focus:ring-pink-500"
                                     />
                                     <span>{s}</span>
                                 </label>
                             ))}
                         </div>
                    </div>

                     {/* Education */}
                     <div>
                         <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Education</label>
                         <div className="h-32 overflow-y-auto border rounded p-2 text-sm space-y-1">
                             {masters.educationLevels.map(e => (
                                 <label key={e} className="flex items-center space-x-2">
                                     <input 
                                        type="checkbox"
                                        checked={filters.education.includes(e)}
                                        onChange={() => toggleArrayFilter('education', e)}
                                     />
                                     <span>{e}</span>
                                 </label>
                             ))}
                         </div>
                    </div>

                     {/* Budget / Income */}
                     <div>
                         <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Income / Budget</label>
                         <div className="h-32 overflow-y-auto border rounded p-2 text-sm space-y-1">
                             {masters.incomeRanges.map(i => (
                                 <label key={i} className="flex items-center space-x-2">
                                     <input 
                                        type="checkbox"
                                        checked={filters.income.includes(i)}
                                        onChange={() => toggleArrayFilter('income', i)}
                                     />
                                     <span>{i}</span>
                                 </label>
                             ))}
                         </div>
                    </div>
                </div>
            </div>

            {/* Results Grid */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-4 flex justify-between items-center shrink-0">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Matches Found</h1>
                        <p className="text-sm text-slate-500">{filteredData.length} profiles match criteria</p>
                    </div>
                    <div>
                        {selectedIds.size > 0 && (
                            <Button onClick={() => setIsShareModalOpen(true)} className="bg-green-600 hover:bg-green-700">
                                <i className="fab fa-whatsapp mr-2"></i> Share Selected ({selectedIds.size})
                            </Button>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {/* Select All Card */}
                         {filteredData.length > 0 && (
                             <div className="col-span-full bg-blue-50 p-3 rounded-lg flex items-center mb-2">
                                 <input 
                                    type="checkbox" 
                                    id="select-all"
                                    checked={selectedIds.size === filteredData.length}
                                    onChange={handleSelectAll}
                                    className="w-5 h-5 text-blue-600 rounded mr-3"
                                 />
                                 <label htmlFor="select-all" className="text-sm font-medium text-blue-800">Select All {filteredData.length} Profiles</label>
                             </div>
                         )}

                         {filteredData.map(item => (
                            <div key={item.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow relative ${selectedIds.has(item.id) ? 'border-pink-500 ring-2 ring-pink-100' : 'border-slate-200'}`}>
                                <div className="absolute top-2 right-2 z-10">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedIds.has(item.id)} 
                                        onChange={() => toggleSelection(item.id)}
                                        className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500" 
                                    />
                                </div>
                                <div className={`h-2 w-full ${item.gender === Gender.MALE ? 'bg-indigo-500' : 'bg-pink-500'}`}></div>
                                <div className="p-5">
                                    <div className="flex items-center space-x-3 mb-3">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-lg ${item.gender === Gender.MALE ? 'bg-indigo-400' : 'bg-pink-400'}`}>
                                            {item.photoUrl ? <img src={item.photoUrl} alt="" className="w-full h-full rounded-full object-cover" /> : <i className="fas fa-user"></i>}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{item.fullName} {item.surname}</h3>
                                            <p className="text-xs text-slate-500">{new Date().getFullYear() - new Date(item.dob).getFullYear()} Yrs | {item.height}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-1 text-xs text-slate-600">
                                        <div className="flex justify-between"><span>Education:</span> <span className="font-semibold text-right truncate w-32">{item.educationLevel[0]}</span></div>
                                        <div className="flex justify-between"><span>Income:</span> <span className="font-semibold">{item.annualIncome}</span></div>
                                        <div className="flex justify-between"><span>Loc:</span> <span className="font-semibold">{item.currentLocation?.city}</span></div>
                                        <div className="flex justify-between"><span>Manglik:</span> <span className="font-semibold">{item.manglik}</span></div>
                                    </div>
                                </div>
                                <div className="bg-slate-50 px-4 py-2 border-t flex justify-between items-center text-xs">
                                     <Link to={`/print/${item.id}`} target="_blank" className="text-blue-600 hover:underline">View PDF</Link>
                                     <span className={`px-2 py-0.5 rounded-full ${item.maritalStatus === 'Never Married' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>{item.maritalStatus}</span>
                                </div>
                            </div>
                         ))}

                         {filteredData.length === 0 && (
                             <div className="col-span-full text-center py-20 text-slate-400">
                                 <i className="fas fa-search text-4xl mb-4 opacity-50"></i>
                                 <p>No profiles match your criteria.</p>
                             </div>
                         )}
                    </div>
                </div>
            </div>

            {/* Share Modal */}
            {isShareModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white p-6 rounded-xl shadow-xl w-96">
                        <h3 className="text-lg font-bold mb-4">Send {selectedIds.size} Profiles</h3>
                        <p className="text-sm text-slate-500 mb-4">You are sharing these profiles. Please record the recipient to avoid duplicates later.</p>
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Recipient Name / Ref</label>
                            <input 
                                className="w-full border rounded px-3 py-2" 
                                value={shareRecipient} 
                                onChange={e => setShareRecipient(e.target.value)} 
                                placeholder="e.g. Ramesh Gupta"
                                autoFocus
                            />
                        </div>
                        <div className="flex justify-end space-x-3">
                            <Button variant="secondary" onClick={() => setIsShareModalOpen(false)}>Cancel</Button>
                            <Button onClick={handleShareSubmit}>Confirm & Share</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

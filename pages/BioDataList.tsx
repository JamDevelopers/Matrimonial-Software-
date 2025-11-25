
import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Status, Role, BioData, Gender, MaritalStatus } from '../types';

export const BioDataList: React.FC = () => {
  const { bioDataList, user, deleteBioData, importBioData, logSharing } = useData();
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [filterText, setFilterText] = useState('');
  const [filterGender, setFilterGender] = useState<'' | Gender>('');
  const [filterMarital, setFilterMarital] = useState<'' | MaritalStatus>('');
  const [groupBy, setGroupBy] = useState<string>('');
  
  // Selection & Share State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareRecipient, setShareRecipient] = useState('');

  // File Import Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === Role.ADMIN;
  const isManager = user?.role === Role.MANAGER;
  const canEdit = isAdmin || isManager;

  const filteredData = useMemo(() => {
    return bioDataList.filter(item => {
      const matchText = 
        item.fullName.toLowerCase().includes(filterText.toLowerCase()) ||
        item.surname.toLowerCase().includes(filterText.toLowerCase()) ||
        item.gotra.toLowerCase().includes(filterText.toLowerCase());
      const matchGender = filterGender ? item.gender === filterGender : true;
      const matchMarital = filterMarital ? item.maritalStatus === filterMarital : true;
      return matchText && matchGender && matchMarital;
    });
  }, [bioDataList, filterText, filterGender, filterMarital]);

  const groupedData = useMemo(() => {
      if (!groupBy) return { 'All Profiles': filteredData };

      return filteredData.reduce((acc, item) => {
          let key = '';
          switch (groupBy) {
              case 'city':
                  key = item.currentLocation?.city || 'Unknown City';
                  break;
              case 'gotra':
                  key = item.gotra || 'Unknown Gotra';
                  break;
              case 'maritalStatus':
                  key = item.maritalStatus;
                  break;
              case 'annualIncome':
                  key = item.annualIncome || 'Not Specified';
                  break;
              case 'status':
                  key = item.status;
                  break;
              default:
                  key = 'All';
          }
          if (!acc[key]) acc[key] = [];
          acc[key].push(item);
          return acc;
      }, {} as Record<string, BioData[]>);
  }, [filteredData, groupBy]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      deleteBioData(id);
    }
  };

  const handleBulkDelete = () => {
      if (window.confirm(`Are you sure you want to DELETE ${selectedIds.size} profiles? This action cannot be undone.`)) {
          selectedIds.forEach(id => deleteBioData(id));
          setSelectedIds(new Set());
      }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>, dataSubset: BioData[]) => {
      const newSet = new Set(selectedIds);
      if (e.target.checked) {
          dataSubset.forEach(d => newSet.add(d.id));
      } else {
          dataSubset.forEach(d => newSet.delete(d.id));
      }
      setSelectedIds(newSet);
  };

  const toggleSelection = (id: string) => {
      const newSet = new Set(selectedIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedIds(newSet);
  };

  const handleDownloadDemo = () => {
      const headers = ['Name', 'Surname', 'Gender', 'DOB', 'Height', 'Gotra', 'Father Name', 'State', 'City', 'Mobile'];
      const rows = [
          ['Amit', 'Bansal', 'Male', '1993-02-15', '5ft 10in', 'Bansal', 'Rajesh Bansal', 'Maharashtra', 'Mumbai', '9898989898'],
          ['Neha', 'Goyal', 'Female', '1996-08-20', '5ft 4in', 'Goyal', 'Suresh Goyal', 'Delhi', 'Delhi', '9797979797'],
          ['Rohit', 'Mittal', 'Male', '1992-11-10', '5ft 11in', 'Mittal', 'Ashok Mittal', 'Karnataka', 'Bangalore', '9696969696'],
          ['Priya', 'Singhal', 'Female', '1997-04-25', '5ft 3in', 'Singhal', 'Manoj Singhal', 'Rajasthan', 'Jaipur', '9595959595'],
          ['Vikram', 'Jindal', 'Male', '1994-01-30', '6ft 0in', 'Jindal', 'Vinod Jindal', 'Gujarat', 'Surat', '9494949494'],
          ['Sneha', 'Garg', 'Female', '1998-07-12', '5ft 2in', 'Garg', 'Anil Garg', 'Maharashtra', 'Pune', '9393939393'],
          ['Rahul', 'Tayal', 'Male', '1991-09-05', '5ft 9in', 'Tayal', 'Sunil Tayal', 'Madhya Pradesh', 'Indore', '9292929292'],
          ['Anjali', 'Bindal', 'Female', '1995-12-18', '5ft 5in', 'Bindal', 'Kamal Bindal', 'Uttar Pradesh', 'Agra', '9191919191'],
          ['Deepak', 'Kansal', 'Male', '1990-03-22', '5ft 8in', 'Kansal', 'Alok Kansal', 'Haryana', 'Gurgaon', '9090909090'],
          ['Riya', 'Airan', 'Female', '1999-06-08', '5ft 6in', 'Airan', 'Sanjay Airan', 'Telangana', 'Hyderabad', '8989898989']
      ];

      const csvContent = "data:text/csv;charset=utf-8," 
          + headers.join(",") + "\n" 
          + rows.map(e => e.join(",")).join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "biodata_import_template.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const text = evt.target?.result as string;
              if (!text) return;

              // Simple CSV Parser
              const lines = text.split('\n');
              const headers = lines[0].split(',').map(h => h.trim());
              
              const parsedData = lines.slice(1).filter(line => line.trim() !== '').map(line => {
                  const values = line.split(',');
                  const entry: any = {};
                  headers.forEach((header, index) => {
                      entry[header] = values[index]?.trim();
                  });
                  return entry;
              });

              if (parsedData.length > 0) {
                  importBioData(parsedData);
              } else {
                  alert("No valid data found in CSV");
              }
              
              // Reset input
              if (fileInputRef.current) fileInputRef.current.value = '';
          };
          reader.readAsText(file);
      }
  };

  const handleShareSubmit = () => {
      if (!shareRecipient) return alert("Please enter recipient details");
      logSharing(Array.from(selectedIds), shareRecipient);
      setIsShareModalOpen(false);
      setSelectedIds(new Set());
      setShareRecipient('');
      alert("Profiles marked as shared successfully.");
  };

  const CardView = ({ data }: { data: BioData[] }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map(item => (
        <div key={item.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow relative ${selectedIds.has(item.id) ? 'border-pink-500 ring-2 ring-pink-100' : 'border-slate-200'}`}>
           {/* Selection Checkbox */}
           <div className="absolute top-2 right-2 z-10">
               <input 
                 type="checkbox" 
                 checked={selectedIds.has(item.id)} 
                 onChange={() => toggleSelection(item.id)}
                 className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500" 
               />
           </div>

           <div className={`h-2 w-full ${item.gender === Gender.MALE ? 'bg-indigo-500' : 'bg-pink-500'}`}></div>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                {item.photoUrl ? (
                  <img src={item.photoUrl} alt={item.fullName} className="w-16 h-16 rounded-full object-cover border-2 border-slate-100" />
                ) : (
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-xl ${item.gender === Gender.MALE ? 'bg-indigo-400' : 'bg-pink-400'}`}>
                    <i className="fas fa-user"></i>
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{item.fullName} {item.surname}</h3>
                  <p className="text-sm text-slate-500">{item.educationLevel[0]}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between border-b border-slate-50 pb-1">
                 <span>Age / Height:</span>
                 <span className="font-medium">{new Date().getFullYear() - new Date(item.dob).getFullYear()} Yrs / {item.height}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1">
                 <span>Gotra:</span>
                 <span className="font-medium">{item.gotra}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1">
                 <span>Location:</span>
                 <span className="font-medium">
                   {[item.currentLocation?.city, item.currentLocation?.state, item.currentLocation?.country].filter(Boolean).join(', ')}
                 </span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1">
                 <span>Status:</span>
                 <span className={`font-medium ${item.maritalStatus === MaritalStatus.NEVER_MARRIED ? 'text-blue-600' : 'text-orange-600'}`}>
                    {item.maritalStatus}
                 </span>
              </div>
            </div>
            {item.status === Status.UPDATED && (
                <div className="mt-2 text-xs text-center bg-yellow-100 text-yellow-800 rounded py-1">
                    Recently Updated
                </div>
            )}
          </div>
          
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center">
             <Link to={`/print/${item.id}`} className="text-slate-600 hover:text-blue-600 text-sm font-medium">
               <i className="fas fa-file-pdf mr-1"></i> PDF
             </Link>
             <div className="flex space-x-3">
               {canEdit && (
                 <Link to={`/edit/${item.id}`} className="text-blue-600 hover:text-blue-700">
                   <i className="fas fa-edit"></i>
                 </Link>
               )}
               {isAdmin && (
                 <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-700">
                   <i className="fas fa-trash-alt"></i>
                 </button>
               )}
             </div>
          </div>
        </div>
      ))}
    </div>
  );

  const TableView = ({ data }: { data: BioData[] }) => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-medium border-b border-slate-200">
                <tr>
                <th className="px-6 py-4 w-10">
                    <input 
                        type="checkbox" 
                        onChange={(e) => handleSelectAll(e, data)} 
                        checked={data.length > 0 && data.every(d => selectedIds.has(d.id))}
                        className="w-4 h-4 text-pink-600 rounded" 
                    />
                </th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Gotra</th>
                <th className="px-6 py-4">Age/Height</th>
                <th className="px-6 py-4">Education</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {data.map(item => (
                <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.has(item.id) ? 'bg-pink-50/30' : ''}`}>
                    <td className="px-6 py-4">
                        <input 
                            type="checkbox" 
                            checked={selectedIds.has(item.id)} 
                            onChange={() => toggleSelection(item.id)}
                            className="w-4 h-4 text-pink-600 rounded" 
                        />
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                        {item.fullName} {item.surname}
                        {item.status === Status.UPDATED && (
                            <span className="ml-2 inline-block w-2 h-2 bg-yellow-400 rounded-full" title="Updated recently"></span>
                        )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{item.gotra}</td>
                    <td className="px-6 py-4 text-slate-600">
                        {new Date().getFullYear() - new Date(item.dob).getFullYear()} Yrs / {item.height}
                    </td>
                        <td className="px-6 py-4 text-slate-600">{item.educationLevel?.join(', ')}</td>
                        <td className="px-6 py-4 text-slate-600">{item.currentLocation?.city}</td>
                    <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${item.status === Status.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {item.maritalStatus}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-4">
                        <Link to={`/print/${item.id}`} className="text-slate-400 hover:text-blue-600" title="Download PDF">
                            <i className="fas fa-file-pdf"></i>
                        </Link>
                        {canEdit && (
                        <Link to={`/edit/${item.id}`} className="text-slate-400 hover:text-blue-600" title="Edit">
                            <i className="fas fa-pencil-alt"></i>
                        </Link>
                        )}
                        {isAdmin && (
                            <button onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-red-600" title="Delete">
                                <i className="fas fa-trash-alt"></i>
                            </button>
                        )}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
    </div>
  );

  return (
    <div className="space-y-6 relative">
      {/* Share Modal */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white p-6 rounded-xl shadow-xl w-96">
                <h3 className="text-lg font-bold mb-4">Send {selectedIds.size} Profiles</h3>
                <p className="text-sm text-slate-500 mb-4">Record who you are sending these profiles to. This helps prevent duplicates.</p>
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Recipient (Name/Email/ID)</label>
                    <input 
                        className="w-full border rounded px-3 py-2" 
                        value={shareRecipient} 
                        onChange={e => setShareRecipient(e.target.value)} 
                        placeholder="e.g. Ramesh Gupta"
                    />
                </div>
                <div className="flex justify-end space-x-3">
                    <Button variant="secondary" onClick={() => setIsShareModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleShareSubmit}>Record & Send</Button>
                </div>
            </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Profiles List</h1>
           <p className="text-sm text-slate-500">Agrawal Sabha Matrimony Database</p>
        </div>
        
        <div className="flex gap-2">
            {selectedIds.size > 0 && (
                <>
                <Button onClick={() => setIsShareModalOpen(true)} variant="secondary" className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
                    <i className="fab fa-whatsapp mr-2"></i> Share ({selectedIds.size})
                </Button>
                {isAdmin && (
                    <Button onClick={handleBulkDelete} variant="secondary" className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100">
                        <i className="fas fa-trash-alt mr-2"></i> Delete ({selectedIds.size})
                    </Button>
                )}
                </>
            )}
            {canEdit && (
            <>
                <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".csv" />
                <Button variant="secondary" onClick={handleDownloadDemo} icon="fa-file-download">Template</Button>
                <Button variant="secondary" onClick={() => fileInputRef.current?.click()} icon="fa-file-import">Import</Button>
                <Link to="/create">
                    <Button icon="fa-plus">Add New</Button>
                </Link>
            </>
            )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
            <i className="fas fa-search absolute left-3 top-3 text-slate-400"></i>
            <input 
                type="text" 
                placeholder="Search Name, Surname, Gotra..." 
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
            />
            </div>
            <select 
                className="w-full lg:w-40 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value as Gender)}
            >
                <option value="">All Genders</option>
                {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <select 
                className="w-full lg:w-40 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                value={filterMarital}
                onChange={(e) => setFilterMarital(e.target.value as MaritalStatus)}
            >
                <option value="">All Marital Status</option>
                {Object.values(MaritalStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-center border-t border-slate-100 pt-4">
             <div className="flex items-center gap-2 w-full lg:w-auto">
                <span className="text-sm font-medium text-slate-500">Group By:</span>
                <select
                    className="flex-1 lg:w-48 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value)}
                >
                    <option value="">None</option>
                    <option value="city">City</option>
                    <option value="gotra">Gotra</option>
                    <option value="maritalStatus">Marital Status</option>
                    <option value="annualIncome">Income Range</option>
                    <option value="status">Profile Status</option>
                </select>
             </div>

            <div className="flex border border-slate-200 rounded-lg p-1">
                <button 
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-1 rounded ${viewMode === 'list' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <i className="fas fa-list"></i>
                </button>
                <button 
                    onClick={() => setViewMode('card')}
                    className={`px-3 py-1 rounded ${viewMode === 'card' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <i className="fas fa-th-large"></i>
                </button>
            </div>
        </div>
      </div>

      {/* Content */}
      {filteredData.length === 0 ? (
          <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
              <i className="fas fa-search text-3xl mb-3 opacity-50"></i>
              <p>No profiles found matching your filters.</p>
          </div>
      ) : (
          <div className="space-y-8">
              {Object.entries(groupedData).map(([groupTitle, items]) => (
                  <div key={groupTitle}>
                      {groupBy && (
                        <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                            <i className="fas fa-layer-group mr-2 text-pink-500"></i>
                            {groupTitle}
                            <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                {items.length}
                            </span>
                        </h3>
                      )}
                      
                      {viewMode === 'card' ? (
                          <CardView data={items} />
                      ) : (
                          <TableView data={items} />
                      )}
                  </div>
              ))}
          </div>
      )}
    </div>
  );
};

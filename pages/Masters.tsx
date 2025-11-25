
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Button } from '../components/Button';
import { MasterData } from '../types';

export const Masters: React.FC = () => {
    const { masters, addMasterItem, removeMasterItem } = useData();
    
    const [selectedCategory, setSelectedCategory] = useState<keyof MasterData>('gotras');
    const [newItem, setNewItem] = useState('');

    const categories: { key: keyof MasterData; label: string }[] = [
        { key: 'gotras', label: 'Gotras' },
        { key: 'communities', label: 'Communities' },
        { key: 'cities', label: 'Cities' },
        { key: 'states', label: 'States' },
        { key: 'countries', label: 'Countries' },
        { key: 'educationLevels', label: 'Education Levels' },
        { key: 'incomeRanges', label: 'Income Ranges' },
        { key: 'committeeMembers', label: 'Committee Members' },
        { key: 'bloodGroups', label: 'Blood Groups' },
        { key: 'heights', label: 'Heights' },
        { key: 'weights', label: 'Weights' },
    ];

    const handleAdd = () => {
        if (!newItem.trim()) return;
        if (masters[selectedCategory].includes(newItem.trim())) {
            alert('Item already exists');
            return;
        }
        addMasterItem(selectedCategory, newItem.trim());
        setNewItem('');
    };

    const handleDelete = (item: string) => {
        if (confirm(`Are you sure you want to remove "${item}"?`)) {
            removeMasterItem(selectedCategory, item);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Master Records Management</h1>
            <p className="text-slate-500 mb-6">Add or remove items from global dropdown lists.</p>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Sidebar */}
                <div className="w-full md:w-64 shrink-0">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        {categories.map(cat => (
                            <button
                                key={cat.key}
                                onClick={() => setSelectedCategory(cat.key)}
                                className={`w-full text-left px-4 py-3 text-sm font-medium border-l-4 transition-colors ${
                                    selectedCategory === cat.key 
                                        ? 'border-blue-600 bg-blue-50 text-blue-700' 
                                        : 'border-transparent text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-slate-800 mb-4 capitalize">
                        Manage {categories.find(c => c.key === selectedCategory)?.label}
                    </h2>

                    <div className="flex gap-3 mb-6">
                        <input 
                            type="text"
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
                            placeholder="Enter new item..."
                            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                        />
                        <Button onClick={handleAdd} icon="fa-plus">Add</Button>
                    </div>

                    <div className="border rounded-lg divide-y divide-slate-100">
                        {masters[selectedCategory].length === 0 ? (
                            <div className="p-8 text-center text-slate-400">No items found. Add one above.</div>
                        ) : (
                            masters[selectedCategory].map((item) => (
                                <div key={item} className="px-4 py-3 flex justify-between items-center hover:bg-slate-50">
                                    <span className="text-slate-700 font-medium">{item}</span>
                                    <button 
                                        onClick={() => handleDelete(item)}
                                        className="text-slate-400 hover:text-red-600 transition-colors"
                                        title="Remove"
                                    >
                                        <i className="fas fa-trash-alt"></i>
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

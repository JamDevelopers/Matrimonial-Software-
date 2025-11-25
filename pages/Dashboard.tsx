import React from 'react';
import { useData } from '../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Gender, MaritalStatus, Status } from '../types';

export const Dashboard: React.FC = () => {
  const { bioDataList } = useData();

  const total = bioDataList.length;
  const active = bioDataList.filter(b => b.status === Status.ACTIVE).length;
  const boys = bioDataList.filter(b => b.gender === Gender.MALE).length;
  const girls = bioDataList.filter(b => b.gender === Gender.FEMALE).length;
  const divorcees = bioDataList.filter(b => b.maritalStatus === MaritalStatus.DIVORCEE).length;

  // Process data for charts
  const gotraMap = bioDataList.reduce((acc: Record<string, number>, curr) => {
    const currentCount = acc[curr.gotra] || 0;
    acc[curr.gotra] = currentCount + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const gotraData = Object.entries(gotraMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5); // Top 5 Gotras

  const StatCard = ({ title, value, icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <p className="text-3xl font-bold text-slate-900">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
        <i className={`fas ${icon} text-white text-xl`}></i>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Matrimonial Dashboard</h1>
          <div className="text-sm text-slate-500">Agrawal Sabha Nasik - Community Overview</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Profiles" value={total} icon="fa-users" color="bg-blue-500" />
        <StatCard title="Boys" value={boys} icon="fa-male" color="bg-indigo-500" />
        <StatCard title="Girls" value={girls} icon="fa-female" color="bg-pink-500" />
        <StatCard title="Divorcee/Widow" value={divorcees} icon="fa-heart-broken" color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gotra Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top 5 Gotras</h3>
          <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gotraData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Ratio */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Gender Ratio</h3>
          <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Boys', value: boys },
                      { name: 'Girls', value: girls }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#6366f1" />
                    <Cell fill="#ec4899" />
                  </Pie>
                  <Tooltip />
                </PieChart>
             </ResponsiveContainer>
             <div className="flex justify-center space-x-6 mt-2">
                <div className="flex items-center text-sm text-slate-600">
                    <span className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></span> Boys
                </div>
                <div className="flex items-center text-sm text-slate-600">
                    <span className="w-3 h-3 bg-pink-500 rounded-full mr-2"></span> Girls
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { DataProvider, useData } from './context/DataContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { BioDataList } from './pages/BioDataList';
import { BioDataForm } from './pages/BioDataForm';
import { MatchMaking } from './pages/MatchMaking';
import { Masters } from './pages/Masters';
import { PrintView } from './pages/PrintView';
import { Role } from './types';
import { MOCK_USERS } from './constants';
import { Button } from './components/Button';

// Mock Login Component
const Login: React.FC = () => {
  const { login, user } = useData();
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');

  if (user) return <Navigate to="/" />;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = MOCK_USERS.find(u => u.username === username && u.password === password);
    if (foundUser) {
      login(foundUser.username, foundUser.role);
    } else {
      setError('Invalid credentials. Try "admin" / "password"');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <i className="fas fa-fingerprint text-4xl text-blue-600 mb-4"></i>
          <h1 className="text-2xl font-bold text-slate-900">BioVault AI</h1>
          <p className="text-slate-500">Sign in to manage bio-data</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="e.g., admin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="e.g., password"
            />
          </div>
          <Button type="submit" className="w-full py-3">Sign In</Button>
          <div className="text-xs text-center text-slate-400 mt-4">
             Demo: Use <b>admin</b> / <b>password</b> or <b>manager</b> / <b>password</b>
          </div>
        </form>
      </div>
    </div>
  );
};

// Protected Route Wrapper
const ProtectedRoute = () => {
  const { user } = useData();
  if (!user) return <Navigate to="/login" />;
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <DataProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Print Route (Outside Layout) */}
          <Route path="/print/:id" element={<PrintView />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/list" element={<BioDataList />} />
            <Route path="/match" element={<MatchMaking />} />
            <Route path="/create" element={<BioDataForm />} />
            <Route path="/edit/:id" element={<BioDataForm />} />
            <Route path="/masters" element={<Masters />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </DataProvider>
  );
};

export default App;

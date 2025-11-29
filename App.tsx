
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, User, Briefcase, Globe, Menu, X, PlusCircle, List, LogIn, UserCircle, LayoutDashboard } from 'lucide-react';
import { UserRole, Translation } from './types';
import GuestHome from './pages/GuestHome';
import GuestPropertyDetails from './pages/GuestPropertyDetails';
import OwnerDashboard from './pages/OwnerDashboard';
import OwnerEditProperty from './pages/OwnerEditProperty';
import OwnerPlans from './pages/OwnerPlans';
import OwnerJobs from './pages/OwnerJobs';
import GuestLogin from './pages/GuestLogin';
import GuestProfile from './pages/GuestProfile';
import Careers from './pages/Careers';
import AdminDashboard from './pages/AdminDashboard';
import { AIChat } from './components/AIChat';

// Simple translation dictionary
const TEXTS: Translation = {
  appName: { en: "UtsavStay", hi: "उत्सव-स्टे" },
  search: { en: "Search", hi: "खोजें" },
  guest: { en: "Guest", hi: "मेहमान" },
  owner: { en: "Owner", hi: "मालिक" },
  toggleLang: { en: "हिंदी", hi: "English" },
  login: { en: "Login", hi: "लॉगिन" },
  profile: { en: "Profile", hi: "प्रोफ़ाइल" }
};

function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-12 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
           <div>
             <h4 className="font-bold text-gray-800 mb-4">UtsavStay</h4>
             <ul className="space-y-2 text-sm text-gray-500">
               <li><Link to="/">Home</Link></li>
               <li><Link to="/careers">Careers</Link></li>
               <li>About Us</li>
             </ul>
           </div>
           <div>
             <h4 className="font-bold text-gray-800 mb-4">For Owners</h4>
             <ul className="space-y-2 text-sm text-gray-500">
               <li><Link to="/owner">Dashboard</Link></li>
               <li><Link to="/owner/plans">Business Plans</Link></li>
               <li><Link to="/owner/jobs">Hire Staff</Link></li>
             </ul>
           </div>
           <div>
             <h4 className="font-bold text-gray-800 mb-4">Support</h4>
             <ul className="space-y-2 text-sm text-gray-500">
               <li>Help Center</li>
               <li>Safety</li>
               <li>Cancellation Options</li>
             </ul>
           </div>
           <div>
             <h4 className="font-bold text-gray-800 mb-4">Admin</h4>
             <ul className="space-y-2 text-sm text-gray-500">
               <li><Link to="/admin" className="flex items-center gap-1"><LayoutDashboard size={14}/> Stakeholders</Link></li>
             </ul>
           </div>
        </div>
        <div className="border-t border-gray-100 mt-8 pt-8 text-center text-xs text-gray-400">
          © 2024 UtsavStay Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

function Layout() {
  const [role, setRole] = useState<UserRole>(UserRole.GUEST);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isGuestLoggedIn, setIsGuestLoggedIn] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();

  const toggleLanguage = () => setLang(prev => prev === 'en' ? 'hi' : 'en');
  
  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    setIsMenuOpen(false);
    if (newRole === UserRole.OWNER) navigate('/owner');
    else navigate('/');
  };

  const t = (key: string) => TEXTS[key]?.[lang] || key;
  const isPropertyPage = location.pathname.startsWith('/property/');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <nav className="bg-white sticky top-0 z-50 border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link to={role === UserRole.OWNER ? "/owner" : "/"} className="flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
            <div className="bg-emerald-600 text-white p-2 rounded-lg">
              <Home size={24} />
            </div>
            <span className="text-xl font-black text-emerald-900 tracking-tight">{t('appName')}</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 font-medium text-sm text-gray-700"
            >
              <Globe size={16} />
              {t('toggleLang')}
            </button>
            <div className="bg-gray-100 p-1 rounded-lg flex items-center">
              <button 
                onClick={() => switchRole(UserRole.GUEST)}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${role === UserRole.GUEST ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}
              >
                {t('guest')}
              </button>
              <button 
                onClick={() => switchRole(UserRole.OWNER)}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${role === UserRole.OWNER ? 'bg-white shadow text-orange-600' : 'text-gray-500'}`}
              >
                {t('owner')}
              </button>
            </div>
            
            {role === UserRole.GUEST && (
              isGuestLoggedIn ? (
                <Link to="/profile" className="flex items-center gap-2 text-emerald-700 font-bold hover:bg-emerald-50 px-3 py-1.5 rounded-full transition-colors">
                  <UserCircle size={20} />
                  {t('profile')}
                </Link>
              ) : (
                <Link to="/login" className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
                  <LogIn size={18} />
                  {t('login')}
                </Link>
              )
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 text-gray-700" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-gray-200 shadow-lg p-4 flex flex-col gap-4">
             {role === UserRole.GUEST && (
              isGuestLoggedIn ? (
                <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-800 font-bold">
                  <UserCircle size={20} />
                  My Profile
                </Link>
              ) : (
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-600 text-white font-bold">
                  <LogIn size={20} />
                  Login / Sign Up
                </Link>
              )
            )}
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 font-bold text-gray-700"
            >
              <Globe size={20} />
              {lang === 'en' ? 'Switch to Hindi' : 'अंग्रेज़ी में बदलें'}
            </button>
            <div className="flex flex-col gap-2">
              <p className="text-xs uppercase font-bold text-gray-400 px-2">Switch Mode</p>
              <button 
                onClick={() => switchRole(UserRole.GUEST)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold ${role === UserRole.GUEST ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <User size={20} />
                Guest Mode
              </button>
              <button 
                onClick={() => switchRole(UserRole.OWNER)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold ${role === UserRole.OWNER ? 'bg-orange-50 text-orange-700 border border-orange-200' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Briefcase size={20} />
                Owner Mode
              </button>
            </div>
            
            <div className="border-t pt-2 mt-2">
                <Link to="/careers" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-gray-600 font-medium">Careers</Link>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto p-4 md:p-6 min-h-[60vh]">
        <Routes>
          {/* Guest Routes */}
          <Route path="/" element={<GuestHome lang={lang} />} />
          <Route path="/property/:id" element={<GuestPropertyDetails lang={lang} isGuestLoggedIn={isGuestLoggedIn} />} />
          <Route path="/login" element={<GuestLogin onLogin={() => setIsGuestLoggedIn(true)} />} />
          <Route path="/profile" element={<GuestProfile />} />
          <Route path="/careers" element={<Careers />} />
          
          {/* Owner Routes */}
          <Route path="/owner" element={<OwnerDashboard lang={lang} />} />
          <Route path="/owner/add" element={<OwnerEditProperty lang={lang} />} />
          <Route path="/owner/edit/:id" element={<OwnerEditProperty lang={lang} />} />
          <Route path="/owner/plans" element={<OwnerPlans lang={lang} />} />
          <Route path="/owner/jobs" element={<OwnerJobs />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>

      <Footer />
      
      {/* Global AI Chat (Shows only if NOT on property details page to avoid duplicates) */}
      {!isPropertyPage && role === UserRole.GUEST && <AIChat />}

      {/* Mobile Bottom Bar for Quick Actions (Owner Only) */}
      {role === UserRole.OWNER && (
        <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around p-2 z-40 safe-area-pb">
          <Link to="/owner" className={`flex flex-col items-center p-2 rounded-lg ${location.pathname === '/owner' ? 'text-orange-600' : 'text-gray-500'}`}>
            <List size={24} />
            <span className="text-xs font-bold mt-1">Dash</span>
          </Link>
          <Link to="/owner/add" className={`flex flex-col items-center p-2 rounded-lg ${location.pathname === '/owner/add' ? 'text-orange-600' : 'text-gray-500'}`}>
            <PlusCircle size={24} />
            <span className="text-xs font-bold mt-1">Add</span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  );
}

import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import Button from '../ui/Button';
import LogoAnimation from '../auth/CompassAnimation';

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </svg>
);

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
);

const Header: React.FC = () => {
  const { isAuthenticated, user, logout, subscriptionPlan } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const [theme, setTheme] = useState(() => {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
        return localStorage.getItem('theme') as 'light' | 'dark';
    }
    return 'light'; // Default to light mode
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const handleThemeSwitch = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isIntroPage = location.pathname === '/';

  const planStyles: Record<string, string> = {
      Free: 'bg-gray-500 text-white',
      Pro: 'bg-pro text-white',
      Ultra: 'bg-ultra text-black',
  }

  return (
    <header className="bg-gray-50/80 dark:bg-brand-dark/80 backdrop-blur-lg sticky top-0 z-50 border-b border-gray-200 dark:border-white/10">
      <nav className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          <div className="flex items-center">
            <NavLink to={isAuthenticated ? "/dashboard" : "/"} className="flex-shrink-0 flex items-center space-x-2">
               <LogoAnimation className="w-10 h-10" />
               <div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">CareerCompass</span>
                <p className="text-xs text-gray-500 dark:text-gray-400">AI Career Guide</p>
               </div>
            </NavLink>
          </div>
          <div className="hidden md:flex items-center space-x-8">
             {isIntroPage && (
                 <>
                    <a href="#features" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors">Features</a>
                    <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors">How It Works</a>
                    <a href="#success-stories" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors">Success Stories</a>
                 </>
             )}
             {isAuthenticated && (
                <NavLink to="/pricing" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors">Pricing</NavLink>
             )}
          </div>
          <div className="flex items-center space-x-4">
            <button 
                onClick={handleThemeSwitch} 
                className="p-2 rounded-full text-gray-500 hover:text-gray-900 hover:bg-black/5 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-white"
                aria-label="Toggle theme"
            >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex items-center space-x-2">
                    <span className="text-gray-600 dark:text-gray-300">Welcome, {user?.name}</span>
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${planStyles[subscriptionPlan]}`}>
                        {subscriptionPlan}
                    </span>
                </div>
                <Button onClick={handleLogout} variant="secondary" size="sm">Logout</Button>
              </div>
            ) : (
                <button 
                    onClick={() => navigate('/auth')} 
                    className="rounded-full bg-gradient-to-r from-primary to-indigo-600 px-8 py-3 text-lg font-semibold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:scale-105 hover:shadow-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-brand-dark"
                >
                    Get Started
                </button>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
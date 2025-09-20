import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import UserProfileModal from '../common/UserProfileModal';
import LogoAnimation from '../auth/CompassAnimation';

interface SidebarProps {
    isSidebarOpen: boolean;
    setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const IconWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="w-6 h-6 flex-shrink-0">{children}</div>
);

// --- Icons ---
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
const DashboardIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const AssessmentIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
const TextCounselorIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>;
const VoiceCounselorIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>;
const CollegeIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>;
const JobPathIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;
const HistoryIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const SettingsIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const LogoutIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const GemIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2L2 7l10 15 10-15-10-5zM2 7l10 5 10-5M12 22V12" /></svg>;
const ArrowLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
);


const Sidebar: React.FC<SidebarProps> = ({ isSidebarOpen, setIsSidebarOpen }) => {
    const { user, logout, isJuniorStudent } = useAppContext();
    const navigate = useNavigate();
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    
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

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };
    
    const navItems = [
        { to: "/dashboard", icon: <DashboardIcon />, text: "Dashboard" },
        { to: "/assessment", icon: <AssessmentIcon />, text: isJuniorStudent ? "Find Your Stream" : "Assessments" },
        { to: "/counselor", icon: <TextCounselorIcon />, text: "AI Counselor" },
        { to: "/college-explorer", icon: <CollegeIcon />, text: "College Explorer" },
        { to: "/job-path", icon: <JobPathIcon />, text: "Job Path" },
    ];
    
    return (
        <>
            <UserProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
            <aside className={`
                fixed inset-y-0 left-0 bg-gray-50/80 dark:bg-sidebar backdrop-blur-lg border-r border-gray-200 dark:border-glow-border 
                flex-shrink-0 flex flex-col p-4 text-gray-800 dark:text-gray-300
                transform transition-all duration-300 ease-in-out z-40
                lg:relative lg:translate-x-0
                ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:w-20'}
            `}>
                 <button 
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                    className="hidden lg:flex absolute -right-4 top-16 z-50 bg-gray-200 dark:bg-gray-800 p-1.5 rounded-full border-2 border-white dark:border-gray-950 text-gray-600 dark:text-gray-300 hover:scale-110 transition-transform"
                    aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                >
                    <div className={`transition-transform duration-300 ${isSidebarOpen ? '' : 'rotate-180'}`}>
                        <ArrowLeftIcon />
                    </div>
                </button>

                 <div className={`flex items-center mb-8 ${isSidebarOpen ? 'space-x-2' : 'lg:justify-center'}`}>
                    <LogoAnimation className="w-10 h-10" />
                    <div className={`${!isSidebarOpen && 'lg:hidden'}`}>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white">CareerCompass</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400">AI Career Guide</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setIsSidebarOpen(false)} // Close on mobile navigation
                            className={({ isActive }) =>
                                `flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors duration-200 ${!isSidebarOpen && 'lg:justify-center'} ${
                                    isActive
                                        ? 'bg-primary/80 text-white font-semibold shadow-lg shadow-primary/30 ring-1 ring-glow-primary'
                                        : 'hover:bg-gray-200 dark:hover:bg-glow'
                                }`
                            }
                        >
                            <IconWrapper>{item.icon}</IconWrapper>
                            <span className={`${!isSidebarOpen && 'lg:hidden'}`}>{item.text}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="mt-auto space-y-4">
                     <button 
                        onClick={handleThemeSwitch} 
                        className={`w-full flex items-center space-x-3 p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-glow ${!isSidebarOpen && 'lg:justify-center'}`}
                        aria-label="Toggle theme"
                    >
                        <IconWrapper>{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</IconWrapper>
                        <span className={`text-sm font-medium ${!isSidebarOpen && 'lg:hidden'}`}>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                    </button>
                     <NavLink
                        to="/pricing"
                        className={`group flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-300 bg-gradient-to-r from-pro/20 to-ultra/20 hover:shadow-lg hover:shadow-pro/20 hover:scale-105 border border-pro/50 ${!isSidebarOpen && 'lg:justify-center'}`}
                    >
                        <IconWrapper><GemIcon /></IconWrapper>
                        <span className={`font-semibold text-transparent bg-clip-text bg-gradient-to-r from-pro to-ultra ${!isSidebarOpen && 'lg:hidden'}`}>Upgrade Plan</span>
                    </NavLink>

                    <div className="border-t border-gray-200 dark:border-glow-border pt-4 space-y-2">
                        <button onClick={() => setIsProfileModalOpen(true)} className={`flex items-center space-x-3 w-full text-left p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-glow transition-colors ${!isSidebarOpen && 'lg:justify-center'}`}>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center font-bold text-white flex-shrink-0">
                                {user?.name.charAt(0).toUpperCase()}
                            </div>
                            <div className={`flex-grow overflow-hidden ${!isSidebarOpen && 'lg:hidden'}`}>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                            </div>
                        </button>
                        <NavLink
                            to="/settings"
                             onClick={() => setIsSidebarOpen(false)} // Close on mobile navigation
                            className={({ isActive }) =>
                                `w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors duration-200 ${!isSidebarOpen && 'lg:justify-center'} ${
                                    isActive
                                        ? 'bg-primary/80 text-white font-semibold shadow-lg shadow-primary/30'
                                        : 'text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-glow'
                                }`
                            }
                        >
                           <IconWrapper><SettingsIcon /></IconWrapper>
                           <span className={`${!isSidebarOpen && 'lg:hidden'}`}>Settings</span>
                        </NavLink>
                        <button onClick={handleLogout} className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors duration-200 text-gray-500 hover:bg-red-100 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-500/20 dark:hover:text-red-300 ${!isSidebarOpen && 'lg:justify-center'}`}>
                           <IconWrapper><LogoutIcon /></IconWrapper>
                           <span className={`${!isSidebarOpen && 'lg:hidden'}`}>Logout</span>
                       </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
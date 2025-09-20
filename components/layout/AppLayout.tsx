import React, { useState } from 'react';
import Sidebar from './Sidebar';
import LogoAnimation from '../auth/CompassAnimation';

const MenuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Default to closed on mobile

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-brand-dark overflow-hidden">
      <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar for mobile, to toggle sidebar */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-gray-50/80 dark:bg-sidebar backdrop-blur-lg border-b border-gray-200 dark:border-glow-border h-20 flex-shrink-0">
             <div className="flex items-center space-x-2">
                <LogoAnimation className="w-10 h-10" />
                <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">CareerCompass</h1>
                </div>
            </div>
          <button onClick={() => setIsSidebarOpen(true)} aria-label="Open sidebar" className="p-2 -mr-2 text-gray-700 dark:text-gray-300">
            <MenuIcon />
          </button>
        </header>
        
        <main className="flex-1 overflow-y-auto bg-dashboard-bg">
          <div className="p-4 sm:p-6 lg:p-8">
              {children}
          </div>
        </main>
      </div>

      {/* Mobile overlay */}
      <div 
        className={`lg:hidden fixed inset-0 bg-black/60 z-30 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
      ></div>
    </div>
  );
};

export default AppLayout;
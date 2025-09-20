import React, { useState, useEffect } from 'react';

interface TabsProps {
  tabs: string[];
  children: React.ReactNode[];
  initialTab?: number;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, children, initialTab = 0 }) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab >= 0 && initialTab < tabs.length) {
      setActiveTab(initialTab);
    }
  }, [initialTab, tabs.length]);

  return (
    <div>
      <div className="border-b border-gray-200 dark:border-glow-border">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab, index) => (
            <button
              key={tab}
              onClick={() => setActiveTab(index)}
              className={`${
                activeTab === index
                  ? 'border-accent text-accent'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
              } whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-lg transition-colors focus:outline-none`}
              aria-current={activeTab === index ? 'page' : undefined}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      <div className="mt-8">
        {children.map((child, index) => (
          <div key={index} className={`${activeTab === index ? 'block' : 'hidden'} animate-fade-in`}>
            {child}
          </div>
        ))}
      </div>
    </div>
  );
};

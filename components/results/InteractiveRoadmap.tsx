import React from 'react';
import { CareerPath } from '../../types';
import Card, { CardContent, CardHeader } from '../ui/Card';

interface InteractiveRoadmapProps {
  roadmap: CareerPath;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(value);

const InteractiveRoadmap: React.FC<InteractiveRoadmapProps> = ({ roadmap }) => {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Interactive Career Roadmap</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">A visual projection for becoming a <strong>{(roadmap.title || '').replace('Roadmap to Becoming a ', '')}</strong>.</p>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto pb-8">
          <div className="relative flex items-center" style={{ minWidth: `${(roadmap.steps?.length || 0) * 250}px` }}>
            {/* --- The main track line --- */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-300 dark:bg-gray-700/50 -translate-y-1/2">
                <div className="h-full bg-gradient-to-r from-primary to-accent-500 animate-background-pan" style={{ backgroundSize: '200% 100%' }}></div>
            </div>

            {/* --- The steps (stations) --- */}
            {(roadmap.steps || []).map((step, index) => (
              <div key={step.step} className="relative flex-1 px-4 z-10 animate-stagger-in" style={{ animationDelay: `${index * 150}ms` }}>
                <div className="relative group">
                  {/* The station dot */}
                  <div className={`w-6 h-6 rounded-full mx-auto ring-4 ring-white dark:ring-dashboard-bg transition-all duration-300 ${step.decision_point ? 'bg-accent-500 group-hover:scale-125' : 'bg-primary group-hover:scale-125'}`}></div>

                  {/* The station info card */}
                  <div className="absolute bottom-full mb-4 w-60 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 group-hover:-translate-y-2 transition-all duration-300 pointer-events-none">
                     <div className="p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl text-center">
                        <span className="bg-primary-500/20 text-primary-500 dark:text-primary-300 text-xs font-semibold px-2 py-1 rounded-full">{step.duration}</span>
                        <h4 className="font-bold text-gray-900 dark:text-white mt-2">{step.title}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{step.description}</p>
                     </div>
                  </div>
                </div>
                
                {/* Info below the line */}
                <div className="text-center mt-4">
                    <p className="font-bold text-gray-900 dark:text-white">{step.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{`Step ${step.step}`}</p>
                </div>
                
                {/* Decision point outcomes */}
                {step.decision_point && step.outcomes && (
                  <div className="mt-4 space-y-2">
                    {step.outcomes.map(outcome => (
                      <div key={outcome.choice} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 text-left text-xs">
                          <p className="font-semibold text-accent-600 dark:text-accent-400">{outcome.choice}</p>
                          <p className="text-gray-700 dark:text-gray-300">Salary Boost: <span className="font-bold text-green-600 dark:text-green-400">+{formatCurrency(outcome.projected_salary_increase)}</span></p>
                          <p className="text-gray-500 dark:text-gray-400">Skills: {(outcome.new_skills || []).join(', ')}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InteractiveRoadmap;
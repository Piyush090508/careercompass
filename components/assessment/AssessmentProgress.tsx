import React from 'react';

interface AssessmentProgressProps {
  currentStep: number;
  totalSteps: number;
}

const AssessmentProgress: React.FC<AssessmentProgressProps> = ({ currentStep, totalSteps }) => {
  const progressPercentage = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div>
      <h1 className="text-2xl font-bold">Personal Assessment</h1>
      <p className="text-gray-500 dark:text-gray-400">Step {currentStep + 1} of {totalSteps}</p>
      <div className="w-full bg-gray-200/50 dark:bg-gray-700/50 rounded-full h-2.5 mt-2 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-primary-400 to-accent-500 h-2.5 rounded-full" 
          style={{ width: `${progressPercentage}%`, transition: 'width 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }} 
          aria-valuenow={progressPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          role="progressbar"
          aria-label="Assessment progress"
        />
      </div>
    </div>
  );
};

export default AssessmentProgress;

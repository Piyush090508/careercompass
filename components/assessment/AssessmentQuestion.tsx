import React from 'react';

// Defines the structure for a single assessment question
interface Question {
  id: string;
  text: string;
  type: 'mcq' | 'textarea';
  options?: string[];
}

interface AssessmentQuestionProps {
  question: Question;
  answer: string | undefined;
  onAnswerChange: (id: string, value: string) => void;
}

const AssessmentQuestion: React.FC<AssessmentQuestionProps> = ({ question, answer, onAnswerChange }) => {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white" id={`question-label-${question.id}`}>{question.text}</h2>
      {question.type === 'textarea' ? (
        <textarea
          id={question.id}
          rows={7}
          className="w-full p-3 border border-gray-300 dark:border-glow-border rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-glow-primary bg-white/50 dark:bg-gray-900/50 text-gray-900 dark:text-white transition-all duration-200"
          value={answer || ''}
          onChange={(e) => onAnswerChange(question.id, e.target.value)}
          placeholder="Your detailed answer helps us find the perfect match..."
          aria-labelledby={`question-label-${question.id}`}
        />
      ) : (
        <div className="space-y-3" role="group" aria-labelledby={`question-label-${question.id}`}>
          {question.options?.map(option => (
            <button
              key={option}
              onClick={() => onAnswerChange(question.id, option)}
              className={`block w-full text-left p-4 border rounded-lg transition-all duration-200 text-base 
                ${answer === option 
                  ? 'bg-glow-primary border-primary ring-2 ring-primary text-white' 
                  : 'bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm border-gray-200 dark:border-glow-border hover:bg-gray-100/50 dark:hover:bg-glow'
                }`}
              aria-pressed={answer === option}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssessmentQuestion;
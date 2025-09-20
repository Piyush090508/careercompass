import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { AptitudeQuestion } from '../types';
import Card, { CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';

const questions: AptitudeQuestion[] = [
  {
    id: 'q1',
    text: 'Which number should come next in the series? 1, 4, 9, 16, __',
    options: ['20', '25', '30', '36'],
    correctAnswer: '25',
  },
  {
    id: 'q2',
    text: 'A car travels at 60 mph. How long will it take to travel 150 miles?',
    options: ['2 hours', '2.5 hours', '3 hours', '3.5 hours'],
    correctAnswer: '2.5 hours',
  },
  {
    id: 'q3',
    text: 'Pen is to Writer as ___ is to Painter.',
    options: ['Brush', 'Canvas', 'Easel', 'Color'],
    correctAnswer: 'Brush',
  },
  {
    id: 'q4',
    text: 'If you fold a square piece of paper in half twice and punch a hole in the center of the folded paper, how many holes will there be when you unfold it?',
    options: ['1', '2', '4', '8'],
    correctAnswer: '4',
  },
  {
    id: 'q5',
    text: 'You have 8 identically-looking balls. One is slightly heavier than the others. Using a balance scale, what is the minimum number of weighings needed to find the heavier ball?',
    options: ['1', '2', '3', '4'],
    correctAnswer: '2',
  },
];

const AptitudeTestPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const navigate = useNavigate();
  const { submitAptitudeTestAnswers, addHistoryEvent } = useAppContext();

  useEffect(() => {
    if (showResult) {
      const timer = setTimeout(() => {
        navigate('/assessment');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [showResult, navigate]);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    const submittedAnswers = questions.map(q => ({
        questionId: q.id,
        selectedAnswer: answers[q.id],
        isCorrect: answers[q.id] === q.correctAnswer
    }));
    const correctAnswers = submittedAnswers.filter(a => a.isCorrect).length;
    
    setScore(correctAnswers);
    await submitAptitudeTestAnswers(submittedAnswers);
    await addHistoryEvent(`Completed Aptitude Test with score ${correctAnswers}/${questions.length}`, 'aptitude');
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  if (showResult) {
    return (
      <div className="flex justify-center">
        <div className="w-full max-w-2xl text-center animate-fade-in-up">
          <Card>
            <CardHeader>
              <h1 className="text-3xl font-bold">Test Completed!</h1>
            </CardHeader>
            <CardContent>
              <p className="text-lg">Your Score:</p>
              <p className="text-6xl font-bold my-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-accent-500">{score} / {questions.length}</p>
              <p className="text-gray-600 dark:text-gray-400">This score has been saved to your profile.</p>
              <p className="text-gray-500 dark:text-gray-500 mt-4">Redirecting you back to your journey...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-2xl animate-fade-in-up">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-bold">Aptitude Test</h1>
            <p className="text-gray-500 dark:text-gray-400">Question {currentStep + 1} of {questions.length}</p>
            <div className="w-full bg-gray-200/50 dark:bg-gray-700/50 rounded-full h-2.5 mt-2 overflow-hidden">
                <div className="bg-gradient-to-r from-primary-400 to-accent-500 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}></div>
            </div>
          </CardHeader>
          <CardContent className="min-h-[280px]">
            <h2 className="text-xl font-semibold mb-6">{currentQuestion.text}</h2>
            <div className="space-y-4">
              {currentQuestion.options.map(option => (
                <button
                  key={option}
                  onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                  className={`block w-full text-left p-4 border rounded-lg transition-all duration-200 text-base font-medium
                    ${answers[currentQuestion.id] === option 
                      ? 'bg-primary/10 dark:bg-primary/20 border-primary dark:border-primary-600 ring-2 ring-primary' 
                      : 'bg-white/50 dark:bg-gray-800/50 border-gray-300/50 dark:border-gray-700/50 hover:bg-gray-100/50 dark:hover:bg-gray-700/50'
                    }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end items-center">
            <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>
              {currentStep < questions.length - 1 ? 'Next Question' : 'Finish Test'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AptitudeTestPage;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Card, { CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import AssessmentProgress from '../components/assessment/AssessmentProgress';
import AssessmentQuestion from '../components/assessment/AssessmentQuestion';

const questions = [
  { 
    id: 'subject_group', 
    text: 'Which group of subjects do you enjoy the most?', 
    type: 'mcq' as const,
    options: [
      'Mathematics & Physics',
      'Biology & Chemistry',
      'Business Studies, Economics & Accountancy',
      'History, Literature & Political Science'
    ]
  },
  { 
    id: 'activity_preference', 
    text: 'What kind of activities do you prefer?', 
    type: 'mcq' as const,
    options: [
      'Building things & solving logical puzzles',
      'Conducting experiments & researching topics',
      'Managing projects & organizing events',
      'Reading, writing & debating ideas'
    ]
  },
  { 
    id: 'career_interest', 
    text: 'Which of these career areas sounds most interesting to you right now?', 
    type: 'mcq' as const,
    options: [
      'Engineering / Technology / Architecture',
      'Medical / Healthcare / Research',
      'Business / Finance / Management',
      'Arts / Humanities / Law / Civil Services'
    ]
  },
  { id: 'education_goal', text: 'Briefly describe what you hope to achieve with your education after completing school.', type: 'textarea' as const },
];

const StreamSelectionPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setStreamSelectionAnswers, streamSelectionAnswers: existingAnswers, addHistoryEvent } = useAppContext();

   useEffect(() => {
    if (existingAnswers) {
        setAnswers(existingAnswers);
    }
  }, [existingAnswers]);

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAnswerChange = (id: string, value: string) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setError(null);
    try {
        await setStreamSelectionAnswers(answers);
        await addHistoryEvent('Completed Stream Selection Assessment', 'assessment');
        navigate('/assessment');
    // Fix: Handled 'unknown' type in catch block to prevent type errors.
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    }
  };
  
  const currentQuestion = questions[currentStep];
  const allQuestionsAnswered = Object.keys(answers).length === questions.length && Object.values(answers).every(a => a.trim() !== '');

  return (
    <div className="flex justify-center">
        <div className="w-full max-w-2xl animate-fade-in-up">
          <Card>
            <CardHeader>
              <AssessmentProgress currentStep={currentStep} totalSteps={questions.length} />
            </CardHeader>
            <CardContent className="min-h-[320px]">
              <AssessmentQuestion 
                question={currentQuestion}
                answer={answers[currentQuestion.id]}
                onAnswerChange={handleAnswerChange}
              />
              {error && <p className="text-red-500 mt-4 text-center">{error}</p>}
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <Button variant="secondary" onClick={handleBack} disabled={currentStep === 0}>
                Back
              </Button>
              {currentStep < questions.length - 1 ? (
                <Button onClick={handleNext} disabled={!answers[currentQuestion.id] || answers[currentQuestion.id].trim() === ''}>
                  Next
                </Button>
              ) : (
                <Button 
                    onClick={handleSubmit} 
                    disabled={!allQuestionsAnswered}
                    size="lg"
                    variant="cta"
                >
                  Save & Continue
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
  );
};

export default StreamSelectionPage;
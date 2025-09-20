import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Card, { CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import AssessmentProgress from '../components/assessment/AssessmentProgress';
import AssessmentQuestion from '../components/assessment/AssessmentQuestion';

const baseQuestions = [
  { 
    id: 'work_environment', 
    text: 'Which work environment sounds most appealing to you?', 
    type: 'mcq' as const,
    options: [
      'A fast-paced, collaborative office with frequent team projects.',
      'A quiet, independent setting where I can focus deeply on my work.',
      'A flexible, remote environment with a lot of autonomy.',
      'A hands-on, dynamic setting like a workshop, lab, or outdoor space.'
    ]
  },
  { 
    id: 'task_type', 
    text: 'When you work on a project, which part are you most drawn to?', 
    type: 'mcq' as const,
    options: [
      'The initial brainstorming and creative ideas.',
      'Organizing the plan and making sure everything runs smoothly.',
      'Solving the complex, technical challenges.',
      'Presenting the final product and sharing it with others.'
    ]
  },
  { 
    id: 'drive', 
    text: 'What is your primary driver for professional success?', 
    type: 'mcq' as const,
    options: [
      'Financial security and stability.',
      'Making a positive impact on society or the world.',
      'Gaining recognition and becoming an expert in my field.',
      'Continuously learning new things and overcoming challenges.'
    ]
  },
  { 
    id: 'problem_approach', 
    text: 'You encounter a problem you\'ve never seen before. What\'s your first instinct?', 
    type: 'mcq' as const,
    options: [
      'Research it thoroughly online and in books.',
      'Break it down into smaller pieces and tackle them one by one.',
      'Discuss it with colleagues or a mentor to get different perspectives.',
      'Start experimenting with potential solutions right away.'
    ]
  },
  { 
    id: 'interest_area', 
    text: 'Which of these broad areas interests you the most?', 
    type: 'mcq' as const,
    options: [
      'Technology and building digital things.',
      'Art, design, and expressing creativity.',
      'Business, finance, and strategy.',
      'Health, science, and understanding the natural world.'
    ]
  },
  { id: 'passion_project', text: 'Describe a project or accomplishment, personal or professional, that you are most proud of. Why does it stand out to you?', type: 'textarea' as const },
  { id: 'strengths', text: 'What are three of your greatest strengths? Provide a brief example for one of them.', type: 'textarea' as const },
  { id: 'learning_topic', text: 'If you had a free weekend to learn anything new, what would you choose and why?', type: 'textarea' as const },
  { id: 'ideal_role', text: 'Besides a specific job title, describe your ideal role in a team. What kind of tasks would you be doing?', type: 'textarea' as const },
  { id: 'future_vision', text: 'Imagine your career five years from now. What does success look like to you?', type: 'textarea' as const },
];

const PersonalAssessmentPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setPersonalAssessmentAnswers, personalAssessmentAnswers: existingAnswers, addHistoryEvent, currentEducation, isJuniorStudent } = useAppContext();

  const isSeniorStudent = useMemo(() => {
    if (!currentEducation) return false;
    const seniorKeywords = ['11th', '12th', 'undergraduate', 'postgraduate', 'working'];
    const lowerCaseEducation = currentEducation.toLowerCase();
    return seniorKeywords.some(kw => lowerCaseEducation.includes(kw));
  }, [currentEducation]);

  const questions = useMemo(() => {
    if (isSeniorStudent) {
        const mcqQuestions = baseQuestions.filter(q => q.type === 'mcq');
        const textareaQuestions = baseQuestions.filter(q => q.type === 'textarea');
        return [...mcqQuestions, ...textareaQuestions];
    }
    // For junior students, only use a subset of questions.
    return baseQuestions.filter(q => ['interest_area', 'task_type', 'problem_approach', 'strengths', 'passion_project'].includes(q.id));
  }, [isSeniorStudent]);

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
    // Check if all questions have been answered
    const allAnswered = questions.every(q => answers[q.id] && answers[q.id].trim() !== '');
    
    if (!allAnswered) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setError(null);
    try {
        await setPersonalAssessmentAnswers(answers);
        await addHistoryEvent('Completed Personal Assessment', 'assessment');
        navigate('/assessment');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    }
  };
  
  const currentQuestion = questions[currentStep];
  const allQuestionsAnswered = questions.every(q => answers[q.id] && answers[q.id].trim() !== '');

  const getProgress = () => {
    if (isJuniorStudent) {
        // This is step 2 of 2 for junior students
        return { current: currentStep + 1, total: questions.length, overallStep: 2, overallTotal: 2 };
    }
    return { current: currentStep + 1, total: questions.length, overallStep: 1, overallTotal: 3 };
  };

  const progress = getProgress();


  return (
    <>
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
                  Save & Finish
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
};

export default PersonalAssessmentPage;
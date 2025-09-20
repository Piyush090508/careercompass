import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { recommendStreamForJuniors } from '../services/geminiService';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CelebrationBackground: React.FC = () => {
  const confettiCount = 150;
  const confetti = [];

  const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'];

  for (let i = 0; i < confettiCount; i++) {
    const style = {
      '--bg': colors[Math.floor(Math.random() * colors.length)],
      left: `${Math.random() * 100}vw`,
      animationDelay: `${Math.random() * 5}s`,
      animationDuration: `${3 + Math.random() * 4}s`,
      transform: `scale(${0.7 + Math.random() * 0.8})`,
    };
    confetti.push(<div key={i} className="confetti-piece" style={style as React.CSSProperties}></div>);
  }

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none -z-10" aria-hidden="true">
      {confetti}
    </div>
  );
};


// --- Type for stream-specific questions ---
interface StreamQuestion {
    id: string;
    text: string;
    options: string[];
    correctAnswer: string;
}

// --- Icons ---
const ThumbsUpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 18.236V6.764l3.12-3.12A2 2 0 0111.536 3h.015a2 2 0 011.414.586l2.828 2.828a2 2 0 01.586 1.414v2.172z" /></svg>;
const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>;


// --- Hardcoded questions for the aptitude test (expanded to 5) ---
const streamQuestions: Record<string, StreamQuestion[]> = {
    Science: [
        { id: 's1', text: 'If a car accelerates from rest at 2 m/s², how far will it travel in 3 seconds? (s = ut + 0.5at²)', options: ['6m', '9m', '12m', '18m'], correctAnswer: '9m' },
        { id: 's2', text: 'What is the chemical symbol for table salt?', options: ['H₂O', 'CO₂', 'NaCl', 'O₂'], correctAnswer: 'NaCl' },
        { id: 's3', text: 'If x + 2y = 8 and 2x - y = 6, what is the value of x?', options: ['2', '4', '5', '6'], correctAnswer: '4' },
        { id: 's4', text: 'Which part of a plant cell is responsible for photosynthesis?', options: ['Mitochondria', 'Nucleus', 'Chloroplast', 'Ribosome'], correctAnswer: 'Chloroplast' },
        { id: 's5', text: 'What comes next in the sequence: 2, 3, 5, 8, 12, __?', options: ['15', '16', '17', '18'], correctAnswer: '17' },
    ],
    Commerce: [
        { id: 'c1', text: 'If a shopkeeper buys an item for ₹80 and sells it for ₹100, what is the profit percentage?', options: ['20%', '25%', '30%', '15%'], correctAnswer: '25%' },
        { id: 'c2', text: 'What does "demand" in economics refer to?', options: ['The amount of a good available', 'The price of a good', 'A consumer\'s desire and willingness to pay for a good', 'The cost to produce a good'], correctAnswer: 'A consumer\'s desire and willingness to pay for a good' },
        { id: 'c3', text: 'If a company\'s assets are ₹50,000 and its liabilities are ₹20,000, what is its equity?', options: ['₹70,000', '₹30,000', '₹2.5', 'Cannot be determined'], correctAnswer: '₹30,000' },
        { id: 'c4', text: 'What does the acronym GST stand for in the Indian context?', options: ['General Sales Tax', 'Goods and Services Tax', 'Government Sales Treaty', 'General Service Tariff'], correctAnswer: 'Goods and Services Tax' },
        { id: 'c5', text: 'Calculate the simple interest on ₹1000 for 2 years at 5% per annum.', options: ['₹50', '₹100', '₹150', '₹200'], correctAnswer: '₹100' },
    ],
    Arts: [
        { id: 'a1', text: 'Who was the first Prime Minister of India?', options: ['Sardar Patel', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'B.R. Ambedkar'], correctAnswer: 'Jawaharlal Nehru' },
        { id: 'a2', text: 'Which of the following is a synonym for "ephemeral"?', options: ['Eternal', 'Permanent', 'Fleeting', 'Strong'], correctAnswer: 'Fleeting' },
        { id: 'a3', text: 'Read the following statement: "All men are mortal. Socrates is a man." What can be concluded?', options: ['Socrates is immortal', 'Socrates is mortal', 'All mortals are men', 'No conclusion possible'], correctAnswer: 'Socrates is mortal' },
        { id: 'a4', text: 'Which is the largest ocean on Earth?', options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], correctAnswer: 'Pacific Ocean' },
        { id: 'a5', text: 'Who is considered the head of the state in the Indian political system?', options: ['The Prime Minister', 'The Chief Justice', 'The President', 'The Speaker of Lok Sabha'], correctAnswer: 'The President' },
    ],
};

const StreamAptitudeTestModal: React.FC<{
    stream: string;
    onClose: () => void;
    onSubmit: (score: number, total: number) => void;
}> = ({ stream, onClose, onSubmit }) => {
    const questions = streamQuestions[stream] || [];
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});

    const handleAnswerSelect = (questionId: string, answer: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: answer }));
    };

    const handleNext = () => {
        if (currentStep < questions.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            const score = questions.filter(q => answers[q.id] === q.correctAnswer).length;
            onSubmit(score, questions.length);
        }
    };

    const currentQuestion = questions[currentStep];
    const progress = ((currentStep + 1) / questions.length) * 100;

    return (
        <div className="p-4 md:p-6">
            <h3 className="text-2xl font-bold text-center text-gray-900 dark:text-white">Aptitude Test for {stream}</h3>
            <p className="text-center text-gray-500 dark:text-gray-400">Question {currentStep + 1} of {questions.length}</p>
            <div className="w-full bg-gray-200/50 dark:bg-gray-700/50 rounded-full h-1.5 mt-4 mb-6 overflow-hidden">
                <div className="bg-gradient-to-r from-primary-400 to-accent-500 h-1.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
            </div>
            <div className="min-h-[200px]">
                <h4 className="text-lg font-semibold mb-4">{currentQuestion.text}</h4>
                <div className="space-y-3">
                    {currentQuestion.options.map(option => (
                        <button key={option} onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                            className={`block w-full text-left p-3 border rounded-lg transition-colors ${answers[currentQuestion.id] === option ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>
                            {option}
                        </button>
                    ))}
                </div>
            </div>
            <div className="mt-6 flex justify-between items-center">
                <Button variant="secondary" onClick={onClose}>Cancel</Button>
                <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>
                    {currentStep < questions.length - 1 ? 'Next' : 'Finish Test'}
                </Button>
            </div>
        </div>
    );
};

const StreamResultPage: React.FC = () => {
    const navigate = useNavigate();
    const { personalAssessmentAnswers, academicsData, streamRecommendation, setStreamRecommendation, addHistoryEvent, setStreamAptitudeResult, streamAptitudeResult } = useAppContext();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showTestResult, setShowTestResult] = useState(false);

    const fetchRecommendation = useCallback(async () => {
        if (!personalAssessmentAnswers || !academicsData) {
            navigate('/assessment');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const result = await recommendStreamForJuniors(personalAssessmentAnswers, academicsData);
            await setStreamRecommendation(result);
            await addHistoryEvent(`Generated Stream Recommendation: ${result.stream}`, 'assessment');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to get recommendation.');
        } finally {
            setIsLoading(false);
        }
    }, [personalAssessmentAnswers, academicsData, setStreamRecommendation, addHistoryEvent, navigate]);

    useEffect(() => {
        if (!streamRecommendation) {
            fetchRecommendation();
        }
    }, [streamRecommendation, fetchRecommendation]);

    const handleTestSubmit = async (score: number, total: number) => {
        if (!streamRecommendation) return;
        const result = { stream: streamRecommendation.stream, score, total };
        await setStreamAptitudeResult(result);
        await addHistoryEvent(`Completed Stream Aptitude Test (${streamRecommendation.stream}) with score ${score}/${total}`, 'aptitude');
        setShowTestResult(true);
    };

    const getSuccessMessage = (score: number, total: number) => {
        const percentage = (score / total) * 100;
        if (percentage >= 80) return "Excellent! You have a strong aptitude for this stream. You're likely to excel in its core subjects.";
        if (percentage >= 50) return "Good job! You have a solid aptitude for this stream. With consistent effort, you can succeed.";
        return "That's a start! While this test indicates some challenges, passion and hard work can overcome any aptitude gap. Explore your interests further!";
    };

    if (isLoading || (!streamRecommendation && !error)) {
        return <LoadingSpinner message="Analyzing your profile to find the best stream..." />;
    }
    
    if (error) {
        return <div className="text-center p-8 text-red-500">{error}</div>;
    }

    return (
        <>
            <CelebrationBackground />
            <div className="max-w-3xl mx-auto animate-fade-in-up space-y-8">
                <Card>
                    <CardHeader className="text-center">
                        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Your Recommended Stream</h1>
                        <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Based on our AI analysis, here is the best fit for you.</p>
                    </CardHeader>
                    <CardContent className="text-center p-8">
                        <h2 className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent mb-4">{streamRecommendation?.stream}</h2>
                        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-xl mx-auto">{streamRecommendation?.justification}</p>
                    
                        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                            <div className="bg-gray-100/50 dark:bg-gray-900/50 p-4 rounded-lg">
                                <h3 className="font-semibold text-lg flex items-center"><ThumbsUpIcon /> <span className="ml-2">Your Strengths</span></h3>
                                <ul className="mt-2 space-y-1 text-gray-600 dark:text-gray-300 list-disc list-inside">
                                    {(streamRecommendation?.strengths || []).map((strength, i) => <li key={i}>{strength}</li>)}
                                </ul>
                            </div>
                            <div className="bg-gray-100/50 dark:bg-gray-900/50 p-4 rounded-lg">
                                <h3 className="font-semibold text-lg flex items-center"><LightbulbIcon /> <span className="ml-2">Areas to Develop</span></h3>
                                <ul className="mt-2 space-y-1 text-gray-600 dark:text-gray-300 list-disc list-inside">
                                    {(streamRecommendation?.challenges || []).map((challenge, i) => <li key={i}>{challenge}</li>)}
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                {streamAptitudeResult ? (
                     <Card>
                        <CardHeader className="text-center">
                            <h2 className="text-2xl font-bold">Your Aptitude Test Result</h2>
                        </CardHeader>
                        <CardContent className="text-center">
                            <p className="text-5xl font-bold my-2">{streamAptitudeResult.score} / {streamAptitudeResult.total}</p>
                            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">{getSuccessMessage(streamAptitudeResult.score, streamAptitudeResult.total)}</p>
                             <Button onClick={() => navigate('/dashboard')} className="mt-6">Back to Dashboard</Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="text-center p-8">
                            <h2 className="text-2xl font-bold">Is this the right path for you?</h2>
                            <p className="text-gray-500 dark:text-gray-400 mt-2">Take a short aptitude test to see how well you align with the core concepts of the {streamRecommendation?.stream} stream.</p>
                            <Button onClick={() => setIsModalOpen(true)} size="lg" variant="cta" className="mt-6">Test My Aptitude for {streamRecommendation?.stream}</Button>
                        </CardContent>
                    </Card>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => !showTestResult && setIsModalOpen(false)}>
                    <div className="w-full max-w-xl" onClick={e => e.stopPropagation()}>
                        <Card>
                           {showTestResult && streamAptitudeResult ? (
                                <div className="p-8 text-center">
                                    <h2 className="text-3xl font-bold">Test Complete!</h2>
                                    <p className="text-6xl font-bold my-4 text-primary">{streamAptitudeResult.score} / {streamAptitudeResult.total}</p>
                                    <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">{getSuccessMessage(streamAptitudeResult.score, streamAptitudeResult.total)}</p>
                                    <Button onClick={() => setIsModalOpen(false)} className="mt-6">Done</Button>
                                </div>
                           ) : (
                                <StreamAptitudeTestModal
                                    stream={streamRecommendation!.stream}
                                    onClose={() => setIsModalOpen(false)}
                                    onSubmit={handleTestSubmit}
                                />
                           )}
                        </Card>
                    </div>
                </div>
            )}
        </>
    );
};

export default StreamResultPage;
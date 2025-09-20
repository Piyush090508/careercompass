import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Card, { CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { generateComprehensiveCareerReport } from '../services/geminiService';
import { getCareerPredictionFromML } from '../services/getCareerPredictionFromML';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Prediction } from '../types';


const LockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const CheckCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const PlayIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>;
const DocumentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>;
const BrainIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.94.39 2.5 2.5 0 0 1-2.01-2.39c-.06-1.92 1.39-3.5 3.45-3.5h1.22c1.78 0 3.23-1.45 3.23-3.23 0-1.78-1.45-3.23-3.23-3.23H9.5A2.5 2.5 0 0 1 7 2.11M14.5 2a2.5 2.5 0 0 0-2.5 2.5v15a2.5 2.5 0 0 0 4.94.39 2.5 2.5 0 0 0 2.01-2.39c.06-1.92-1.39-3.5-3.45-3.5h-1.22c-1.78 0-3.23-1.45-3.23-3.23 0-1.78 1.45-3.23 3.23-3.23h2.27A2.5 2.5 0 0 0 17 2.11"></path></svg>;
const GraduationCapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 12 3 12 0v-5"></path></svg>;

type Status = 'locked' | 'todo' | 'completed';

interface AssessmentStepProps {
  title: string;
  description: string;
  status: Status;
  onAction: () => void;
  actionText: string;
  icon: React.ReactNode;
  stepNumber: number;
}

const AssessmentStep: React.FC<AssessmentStepProps> = ({ title, description, status, onAction, actionText, icon, stepNumber }) => {
  const isLocked = status === 'locked';
  const isCompleted = status === 'completed';

  return (
    <div className="relative pl-8 animate-stagger-in">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-gray-50 dark:bg-brand-dark ring-4 ring-white dark:ring-gray-900/40 z-10">
        {isLocked ? (
          <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center">
            <LockIcon />
          </div>
        ) : isCompleted ? (
          <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center">
              <CheckCircleIcon className="text-brand-dark" />
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white font-bold">
              {stepNumber}
          </div>
        )}
      </div>
      <Card className={`transition-all duration-300 ${isLocked ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl hover:-translate-y-1'}`}>
        <CardContent className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className={`p-4 rounded-lg bg-primary/20 text-primary-500 dark:text-primary-300 flex-shrink-0 ${isLocked ? 'grayscale' : ''}`}>
            {icon}
          </div>
          <div className="flex-grow">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{description}</p>
          </div>
          <div className="w-full md:w-auto flex-shrink-0">
            <Button onClick={onAction} disabled={isLocked} className="w-full md:w-auto" variant={isCompleted ? 'secondary' : 'primary'}>
              <span className="flex items-center justify-center gap-2">
                {isCompleted ? <EditIcon /> : <PlayIcon />}
                {actionText}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};


const AssessmentPage: React.FC = () => {
    const navigate = useNavigate();
    const { 
        personalAssessmentAnswers, 
        academicsData, 
        isJuniorStudent,
        aptitudeTestScore,
        collegePreferences,
        currentEducation,
        streamSelectionAnswers,
        setResults,
        addHistoryEvent
    } = useAppContext();
    
    const [isReanalyzing, setIsReanalyzing] = useState(false);
    const [reanalyzeError, setReanalyzeError] = useState<string | null>(null);

    // Determine statuses for senior student path
    const professional_academicsStatus: Status = academicsData ? 'completed' : 'todo';
    const professional_personalStatus: Status = professional_academicsStatus === 'completed' ? (personalAssessmentAnswers ? 'completed' : 'todo') : 'locked';
    const professional_aptitudeStatus: Status = professional_personalStatus === 'completed' ? (aptitudeTestScore !== null ? 'completed' : 'todo') : 'locked';
    const professional_allCompleted = professional_academicsStatus === 'completed' && professional_personalStatus === 'completed' && professional_aptitudeStatus === 'completed';

    // Determine statuses for junior student path
    const junior_academicsStatus: Status = academicsData ? 'completed' : 'todo';
    const junior_personalStatus: Status = junior_academicsStatus === 'completed' ? (personalAssessmentAnswers ? 'completed' : 'todo') : 'locked';
    const junior_allCompleted = junior_academicsStatus === 'completed' && junior_personalStatus === 'completed';

    const handleReanalyze = async () => {
        if (!personalAssessmentAnswers || !academicsData) {
            setReanalyzeError("Please complete your academic and personal assessments first.");
            return;
        }
        
        setIsReanalyzing(true);
        setReanalyzeError(null);
        try {
            let mlPredictions: Prediction[] | null = null;
            try {
                mlPredictions = await getCareerPredictionFromML(
                    personalAssessmentAnswers,
                    aptitudeTestScore,
                    academicsData,
                    currentEducation,
                    streamSelectionAnswers,
                );
            } catch (mlError) {
                console.error("ML API call failed, proceeding without ML predictions:", mlError);
            }

            const geminiResults = await generateComprehensiveCareerReport(
                personalAssessmentAnswers,
                aptitudeTestScore,
                academicsData,
                currentEducation,
                streamSelectionAnswers,
                collegePreferences,
                mlPredictions
            );

            const resultsWithMl = { ...geminiResults, ml_predictions: mlPredictions };

            await setResults(resultsWithMl);
            await addHistoryEvent('Generated Career Report with ML', 'assessment');
            navigate('/results');
        } catch (err) {
            setReanalyzeError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
        } finally {
            setIsReanalyzing(false);
        }
    };
    
    const SchoolPath = () => (
        <div className="relative">
            <div className="absolute left-4 top-4 h-[calc(100%-2rem)] w-0.5 bg-gray-300 dark:bg-gray-700/50" aria-hidden="true"></div>
            <div className="space-y-8">
                <AssessmentStep
                    stepNumber={1}
                    title="Academic Profile"
                    description="Provide your 10th marks for tailored stream recommendations."
                    status={junior_academicsStatus}
                    onAction={() => navigate('/academics')}
                    actionText={junior_academicsStatus === 'completed' ? 'Edit Profile' : 'Add Details'}
                    icon={<GraduationCapIcon />}
                />
                <AssessmentStep
                    stepNumber={2}
                    title="Personal Assessment"
                    description="Answer questions about your interests and personality."
                    status={junior_personalStatus}
                    onAction={() => navigate('/personal-assessment')}
                    actionText={junior_personalStatus === 'completed' ? 'Edit Answers' : 'Start Now'}
                    icon={<DocumentIcon />}
                />
            </div>
        </div>
    );
    
    const ProfessionalPath = () => (
        <div className="relative">
            <div className="absolute left-4 top-4 h-[calc(100%-2rem)] w-0.5 bg-gray-300 dark:bg-gray-700/50" aria-hidden="true"></div>
            <div className="space-y-8">
                 <AssessmentStep
                    stepNumber={1}
                    title="Academic Profile"
                    description="Provide your academic history and exam scores for tailored recommendations."
                    status={professional_academicsStatus}
                    onAction={() => navigate('/academics')}
                    actionText={professional_academicsStatus === 'completed' ? 'Edit Profile' : 'Add Details'}
                    icon={<GraduationCapIcon />}
                />
                <AssessmentStep
                    stepNumber={2}
                    title="Personal Assessment"
                    description="Answer questions about your personality, interests, and work style."
                    status={professional_personalStatus}
                    onAction={() => navigate('/personal-assessment')}
                    actionText={professional_personalStatus === 'completed' ? 'Edit Answers' : 'Start Now'}
                    icon={<DocumentIcon />}
                />
                 <AssessmentStep
                    stepNumber={3}
                    title="Career Aptitude Test"
                    description="A short test to gauge your logical and critical thinking skills."
                    status={professional_aptitudeStatus}
                    onAction={() => navigate('/aptitude-test')}
                    actionText={professional_aptitudeStatus === 'completed' ? 'Retake Test' : 'Start Test'}
                    icon={<BrainIcon />}
                />
            </div>
        </div>
    );

    const allCompleted = isJuniorStudent ? junior_allCompleted : professional_allCompleted;

    return (
        <>
            {isReanalyzing && <LoadingSpinner message="Analyzing your profile with ML + AI..." />}
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Your Assessment Journey</h1>
                    <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">
                        {isJuniorStudent
                         ? "Complete these steps to discover the best academic stream for you."
                         : "Complete these steps in order to unlock your personalized career report."
                        }
                    </p>
                </div>
                
                <div className="animate-fade-in">
                    {isJuniorStudent ? <SchoolPath /> : <ProfessionalPath />}
                </div>

                {allCompleted && (
                     <div className="mt-12 text-center animate-fade-in-up">
                         <Card className="bg-gradient-to-r from-green-500/20 to-blue-500/20">
                             <CardContent className="p-8">
                                 <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Congratulations! You're All Set!</h2>
                                  <p className="text-gray-600 dark:text-gray-300 mt-2">
                                    {isJuniorStudent 
                                    ? "You have completed all the necessary steps to get your stream recommendation."
                                    : "You've completed the initial assessments. You can now set your college preferences or re-analyze your profile."
                                    }
                                 </p>
                                 <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button 
                                        onClick={() => navigate(isJuniorStudent ? '/stream-result' : '/college-finder')} 
                                        size="lg" 
                                        variant="cta" 
                                    >
                                        {isJuniorStudent ? 'Get My Stream Recommendation' : 'Find/Update College Preferences'}
                                    </Button>
                                    {!isJuniorStudent && (
                                        <Button
                                            onClick={handleReanalyze}
                                            size="lg"
                                            variant="secondary"
                                            isLoading={isReanalyzing}
                                        >
                                            Re-generate Report
                                        </Button>
                                    )}
                                 </div>
                                  {reanalyzeError && <p className="text-red-500 mt-4 text-center">{reanalyzeError}</p>}
                             </CardContent>
                         </Card>
                    </div>
                )}
            </div>
        </>
    );
};

export default AssessmentPage;
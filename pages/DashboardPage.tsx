

import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Card, { CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { getUpcomingExams } from '../services/geminiService';
import { LiveExam } from '../types';


// --- Icons ---
const AssessmentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>;
const CareerMatchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>;
const CollegeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 12 3 12 0v-5"></path></svg>;
const TextCounselorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><path d="m12 6-2 3-2-3"/><path d="m17 6-2 3-2-3"/></svg>;
// Fix: Updated component to accept props so className can be passed.
const CalendarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;


const StatCard = ({ icon, value, title, subtitle, iconBgClass, ...props }: { icon: React.ReactNode, value: string, title: string, subtitle: string, iconBgClass: string, [key: string]: any }) => (
    <Card tilt={true} {...props}>
        <CardContent className="flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${iconBgClass}`}>
                {icon}
            </div>
            <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
                <p className="font-semibold text-gray-800 dark:text-gray-200">{title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
            </div>
        </CardContent>
    </Card>
);

const ProgressItem: React.FC<{isCompleted: boolean, children: React.ReactNode}> = ({ isCompleted, children }) => (
    <div className="flex items-center">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 flex-shrink-0 ${isCompleted ? 'bg-accent' : 'border-2 border-gray-400 dark:border-gray-500'}`}>
            {isCompleted && <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-brand-dark" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
        </div>
        <span className={`text-sm ${isCompleted ? 'text-gray-800 dark:text-gray-300' : 'text-gray-500 dark:text-gray-500'}`}>{children}</span>
    </div>
);

const DashboardPage: React.FC = () => {
    const { user, assessmentResults, academicsData, history, personalAssessmentAnswers, isJuniorStudent, streamRecommendation, aptitudeTestScore } = useAppContext();
    const navigate = useNavigate();

    const [liveExams, setLiveExams] = useState<LiveExam[]>([]);
    const [examSources, setExamSources] = useState<{ title: string; uri: string }[]>([]);
    const [isLoadingExams, setIsLoadingExams] = useState(true);
    const [examError, setExamError] = useState<string | null>(null);

    useEffect(() => {
        const fetchExams = async () => {
            setIsLoadingExams(true);
            setExamError(null);
            try {
                const { exams, sources } = await getUpcomingExams(isJuniorStudent);
                setLiveExams(exams);
                setExamSources(sources);
            } catch (error) {
                console.error("Failed to fetch exams:", error);
                setExamError("Could not load live exam data. Please try again later.");
            } finally {
                setIsLoadingExams(false);
            }
        };

        fetchExams();
    }, [isJuniorStudent]);


    const getNextStep = () => {
        if (isJuniorStudent) {
            if (!academicsData) return { text: "Start Academic Profile", path: "/academics" };
            if (!personalAssessmentAnswers) return { text: "Complete Personal Assessment", path: "/personal-assessment" };
            if (!streamRecommendation) return { text: "Get Your Stream Recommendation", path: "/assessment" };
            return { text: "View Your Stream Recommendation", path: "/stream-result" };
        } else {
            if (!academicsData) return { text: "Start with Your Academic Profile", path: "/academics" };
            if (!personalAssessmentAnswers) return { text: "Complete Your Personal Assessment", path: "/personal-assessment" };
            if (aptitudeTestScore === null) return { text: "Take the Career Aptitude Test", path: "/aptitude-test" };
            if (!assessmentResults) return { text: "Find the Best College For You", path: "/college-finder" };
            return { text: "View Your Career Report", path: "/results" };
        }
    };

    const nextStep = getNextStep();
    const isReportReady = nextStep.path === '/results';
    const isStreamReady = nextStep.path === '/stream-result';
    const isFinderReady = nextStep.path === '/college-finder';

    // FIX: Safely access nested properties with optional chaining (?.) to prevent crashes when data is missing.
    const careerMatches = assessmentResults?.career_matches?.length || 0;
    const collegesToExplore = assessmentResults?.suggested_colleges?.length || 0;
    
    // Progress for senior students
    const professionalProgress = {
        academics: academicsData !== null,
        personalAssessment: personalAssessmentAnswers !== null,
        aptitudeTest: aptitudeTestScore !== null,
    };
    const professionalAssessmentsCompleted = (professionalProgress.academics ? 1 : 0) + (professionalProgress.personalAssessment ? 1 : 0) + (professionalProgress.aptitudeTest ? 1 : 0);

    // Progress for junior students
    const juniorProgress = {
        academics: academicsData !== null,
        personalAssessment: personalAssessmentAnswers !== null,
    };
    const juniorAssessmentsCompleted = (juniorProgress.academics ? 1 : 0) + (juniorProgress.personalAssessment ? 1 : 0);

    const handleCollegeCardClick = () => {
        if (collegesToExplore > 0 && assessmentResults) {
            navigate('/results', { state: { openTab: 'College Suggestions' } });
        }
    };

    const welcomeTitle = isReportReady ? `Congratulations, ${user?.name}! 🎉` 
      : isStreamReady ? `Your Stream Recommendation is Ready, ${user?.name}! ✨` 
      : isFinderReady ? `Ready to Find Your College, ${user?.name}? 🚀`
      : `Welcome to your Career Journey, ${user?.name}! 👋`;

    const welcomeText = isReportReady
      ? "Your personalized career report is ready. Discover the path that's right for you."
      : isStreamReady
      ? "We've analyzed your profile and found the best academic stream for you. Let's check it out!"
      : isFinderReady
      ? "You've completed the assessments. Now, let's add a few final details to find the perfect colleges for you."
      : isJuniorStudent
      ? "Your path to choosing the right stream after 10th grade starts here. Let's begin with the first step."
      : "Your personalized AI career counselor is ready to guide you. Here is your next step.";


    const ExamContent = () => {
        if (isLoadingExams) {
            return (
                <div className="space-y-3 pt-2">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-12 bg-gray-200 dark:bg-gray-800/50 rounded-lg animate-pulse"></div>
                    ))}
                </div>
            );
        }

        if (examError) {
            return <p className="text-center py-4 text-sm text-red-500 dark:text-red-400">{examError}</p>;
        }

        if (liveExams.length === 0) {
            return <p className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">No major exams found for your profile at this time.</p>;
        }

        const calculateDaysRemaining = (dateString: string) => {
            const examDate = new Date(dateString);
            const today = new Date();

            examDate.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);

            if (isNaN(examDate.getTime())) {
                const dateMatch = dateString.match(/\d{4}-\d{2}-\d{2}/);
                if (dateMatch) {
                    const parsedDate = new Date(dateMatch[0]);
                    if (!isNaN(parsedDate.getTime())) {
                       examDate.setTime(parsedDate.getTime());
                    } else {
                       return dateString;
                    }
                } else {
                    return dateString;
                }
            }

            const diffTime = examDate.getTime() - today.getTime();
            if (diffTime < 0) {
                return "Concluded";
            }
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) {
                return "Today";
            }
            if (diffDays === 1) {
                return "Tomorrow";
            }
            return `${diffDays} days left`;
        };

        return (
            <div className="mt-4 space-y-3">
                {liveExams.map(exam => (
                    <div key={exam.name} className="flex items-center justify-between p-3 rounded-lg bg-gray-100/50 dark:bg-gray-800/50 transition-colors">
                        <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm truncate pr-4">{exam.name}</p>
                        <span className="text-xs font-bold text-primary dark:text-accent-500 bg-primary/10 dark:bg-accent/10 px-2.5 py-1 rounded-full flex-shrink-0">
                            {calculateDaysRemaining(exam.date)}
                        </span>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <Card className={(isReportReady || isStreamReady) ? 'bg-gradient-to-r from-green-500/20 to-blue-500/20' : 'dark:bg-gray-900/50'}>
                <CardContent>
                    <div className="text-center">
                        <div className="animate-fade-in-up">
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{welcomeTitle}</h1>
                            <p className="mt-2 text-gray-600 dark:text-gray-300">{welcomeText}</p>
                        </div>
                        <div className="mt-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                            {isReportReady ? (
                                <button
                                    onClick={() => navigate(nextStep.path)}
                                    className="rounded-full bg-gradient-to-r from-primary to-indigo-600 px-10 py-4 text-lg font-semibold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:scale-105 hover:shadow-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-brand-dark"
                                >
                                    {nextStep.text}
                                </button>
                            ) : (
                                <Button variant={(isStreamReady || isFinderReady) ? 'primary' : 'cta'} size="lg" onClick={() => navigate(nextStep.path)}>
                                    {nextStep.text}
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stats Grid */}
            {!isJuniorStudent && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="animate-stagger-in" style={{animationDelay: '100ms'}}>
                    <StatCard 
                        icon={<AssessmentIcon />}
                        value={`${professionalAssessmentsCompleted}/3`}
                        title="Assessments Taken"
                        subtitle="Academic, Personal, Aptitude"
                        iconBgClass="bg-green-500/20 text-green-500 dark:text-green-300"
                    />
                </div>
                 <div className="animate-stagger-in" style={{animationDelay: '200ms'}}>
                    <StatCard 
                        icon={<CareerMatchIcon />}
                        value={String(careerMatches)}
                        title="Career Matches"
                        subtitle="Personalized recommendations"
                        iconBgClass="bg-purple-500/20 text-purple-500 dark:text-purple-300"
                    />
                </div>
                 <div className="animate-stagger-in" style={{animationDelay: '300ms'}}>
                    <StatCard 
                        icon={<CollegeIcon />}
                        value={String(collegesToExplore)}
                        title="Colleges Suggested"
                        subtitle="Ready for you to explore"
                        iconBgClass="bg-pink-500/20 text-pink-500 dark:text-pink-300"
                        onClick={handleCollegeCardClick}
                        className={collegesToExplore > 0 ? 'cursor-pointer' : ''}
                    />
                </div>
            </div>}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardContent>
                            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Quick Actions</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Jump to any section of the app</p>
                            <div className="mt-4 grid grid-cols-2 gap-4">
                               <Button variant="secondary" onClick={() => navigate('/assessment')}>
                                {isJuniorStudent ? 'Find Your Best Stream' : 'View Assessment Journey'}
                               </Button>
                               <Button variant="secondary" onClick={() => navigate('/counselor')} disabled={!assessmentResults}>
                                   <span className="flex items-center justify-center gap-2"><TextCounselorIcon /> AI Counselor</span>
                                </Button>
                               {!isJuniorStudent && <Button variant="secondary" onClick={() => navigate('/results')} disabled={!assessmentResults} className="col-span-2">View My Report</Button>}
                               {isJuniorStudent && <Button variant="secondary" onClick={() => navigate('/stream-result')} disabled={!streamRecommendation} className="col-span-2">View Stream Recommendation</Button>}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-6">
                     <Card>
                        <CardContent>
                             <div className="flex justify-between items-center">
                                <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Your Progress</h3>
                                <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>View All</Button>
                            </div>
                             <p className="text-gray-500 dark:text-gray-400 text-sm">Keep track of your journey</p>
                             <div className="mt-4 space-y-3">
                                {isJuniorStudent ? (
                                    <>
                                        <ProgressItem isCompleted={juniorProgress.academics}>Complete Academic Profile</ProgressItem>
                                        <ProgressItem isCompleted={juniorProgress.personalAssessment}>Complete Personal Assessment</ProgressItem>
                                    </>
                                ) : (
                                    <>
                                        <ProgressItem isCompleted={professionalProgress.academics}>Complete Academic Profile</ProgressItem>
                                        <ProgressItem isCompleted={professionalProgress.personalAssessment}>Complete Personal Assessment</ProgressItem>
                                        <ProgressItem isCompleted={professionalProgress.aptitudeTest}>Take Career Aptitude Test</ProgressItem>
                                    </>
                                )}
                             </div>
                        </CardContent>
                    </Card>
                    <div className="animate-stagger-in" style={{animationDelay: '400ms'}}>
                        <Card>
                            <CardContent>
                                <div className="flex justify-between items-center">
                                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Live Upcoming Exams</h3>
                                    <CalendarIcon className="text-gray-400" />
                                </div>
                                <p className="text-gray-500 dark:text-gray-400 text-sm">Key dates powered by AI Search.</p>
                                <ExamContent />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
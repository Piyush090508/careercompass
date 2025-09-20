import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Tabs } from '../components/ui/Tabs';
import CareerSimulationModal from '../components/results/CareerSimulationModal';
import InteractiveRoadmap from '../components/results/InteractiveRoadmap';
import { College } from '../types';
import { colleges } from '../data/colleges';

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


const LockIcon = ({className = ''}: {className?: string}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;

const RadialProgress = ({ percentage }: { percentage: number }) => {
  const radius = 50; const stroke = 8; const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI; const strokeDashoffset = circumference - (percentage / 100) * circumference;
  return (
    <div className="relative flex items-center justify-center w-28 h-28">
      <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
        <circle stroke="currentColor" className="text-gray-200 dark:text-gray-700" fill="transparent" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius}/>
        <circle stroke="url(#progressGradient)" fill="transparent" strokeWidth={stroke} strokeDasharray={circumference + ' ' + circumference} style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.8s ease-out' }} strokeLinecap="round" r={normalizedRadius} cx={radius} cy={radius}/>
        <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#5865F2" />
                <stop offset="100%" stopColor="#57F287" />
            </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-2xl font-bold text-gray-900 dark:text-white">{percentage}%</span>
    </div>
  );
};

const ResourceIcon = ({ type }: { type: string }) => {
  const iconClass = "w-6 h-6 mr-3 text-primary";
  if (type === 'Course') return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
  if (type === 'Article') return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
  if (type === 'Video') return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
  return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>;
};

const UpgradePrompt = () => {
    const navigate = useNavigate();
    return (
        <Card className="text-center p-8 my-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Unlock Your Full Potential</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Upgrade to Pro to view all your career matches, get access to the Learning Hub, and chat with your AI Counselor.</p>
            <Button size="lg" onClick={() => navigate('/pricing')} className="mt-6">Upgrade My Plan</Button>
        </Card>
    )
}

const ResultsPage: React.FC = () => {
  const { assessmentResults, subscriptionPlan, addHistoryEvent, history } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [simulationModalOpen, setSimulationModalOpen] = useState(false);
  const [selectedCareerForSim, setSelectedCareerForSim] = useState<string>('');

  useEffect(() => {
    if (assessmentResults && !history.some(e => e.icon === 'results_viewed')) {
      addHistoryEvent('Viewed Assessment Results', 'results_viewed');
    }
  }, [assessmentResults, addHistoryEvent, history]);

  const handleStartSimulation = (career: string) => {
    setSelectedCareerForSim(career);
    setSimulationModalOpen(true);
  }

  const findInternalCollege = (aiCollege: College): College | undefined => {
    if (!aiCollege.name) return undefined;

    // 1. Clean AI-suggested name.
    const cleanAiName = aiCollege.name.toLowerCase().replace(/[.,()]/g, '');
    
    return colleges.find(c => {
        const cleanInternalName = c.name.toLowerCase().replace(/[.,()]/g, '');

        // 2. Direct substring match (catches full or partial name matches).
        if (cleanInternalName.includes(cleanAiName) || cleanAiName.includes(cleanInternalName)) {
            return true;
        }

        // 3. Token-based matching with acronym expansion for better accuracy.
        // This handles cases like "IIT Ropar" matching "Indian Institute of Technology Ropar".
        const aiWords = cleanAiName.split(' ').filter(Boolean);
        
        const allWordsPresent = aiWords.every(word => {
            // Expand common acronyms
            if (word === 'iit') {
                return cleanInternalName.includes('indian institute of technology');
            }
            if (word === 'nit') {
                return cleanInternalName.includes('national institute of technology');
            }
            if (word === 'iiit') {
                // IIIT can be Indian or International
                return cleanInternalName.includes('indian institute of information technology') || cleanInternalName.includes('international institute of information technology');
            }
            // For other words, just check for simple inclusion.
            return cleanInternalName.includes(word);
        });

        if (allWordsPresent) {
            return true;
        }

        return false;
    });
  };

  const handleCollegeClick = (college: College) => {
    const internalCollege = findInternalCollege(college);
    if (internalCollege?.id) {
        navigate(`/college-detail/${internalCollege.id}`);
    } else {
        alert("Sorry, we don't have detailed data for this college right now.");
    }
  };
  
  const CollegeCard = ({ college }: { college: College }) => (
    <Card 
        tilt 
        onClick={() => handleCollegeClick(college)}
        className="p-5 h-full flex flex-col cursor-pointer group hover:border-primary/80 hover:-translate-y-1 transition-all duration-300"
    >
        <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-primary dark:group-hover:text-primary-400 transition-colors">{college.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{college.location}</p>
        <p className="mt-2 text-gray-600 dark:text-gray-300 flex-grow line-clamp-3">{college.description}</p>
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-glow-border">
            <h4 className="font-semibold text-sm">Relevant Programs:</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">{(college.relevant_programs || []).join(', ')}</p>
        </div>
    </Card>
);

  const nationalColleges = useMemo(() => (assessmentResults?.suggested_colleges || []).filter(c => c.country === 'India'), [assessmentResults]);
  const internationalColleges = useMemo(() => (assessmentResults?.suggested_colleges || []).filter(c => c.country !== 'India'), [assessmentResults]);

  if (!assessmentResults) {
    return (
      <div className="text-center py-20 animate-fade-in-up">
        <h1 className="text-2xl text-gray-900 dark:text-white">No assessment results found.</h1>
        <Button onClick={() => navigate('/assessment')} className="mt-4">Take the Assessment</Button>
      </div>
    );
  }

  const { summary, soft_skills_analysis = [], career_matches = [], suggested_colleges = [], career_path_roadmap, ml_predictions } = assessmentResults;
  const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(value);
  const isFreePlan = subscriptionPlan === 'Free';
  const tabNames = ["Report Summary", "Career Matches", "Career Roadmap", "College Suggestions"];

  const tabNameFromState = location.state?.openTab;
  const initialTabIndex = tabNameFromState ? tabNames.indexOf(tabNameFromState) : 0;

  return (
    <>
      <CelebrationBackground />
      {simulationModalOpen && (
        <CareerSimulationModal 
            careerName={selectedCareerForSim}
            isOpen={simulationModalOpen}
            onClose={() => setSimulationModalOpen(false)}
        />
      )}
      <div className="container mx-auto">
        <div className="space-y-12">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white">Your Personalized Career Report</h1>
            <p className="mt-3 text-xl text-gray-600 dark:text-gray-300">Here's what our AI discovered about your potential.</p>
          </div>

          <Tabs tabs={tabNames} initialTab={initialTabIndex > -1 ? initialTabIndex : 0}>
            {/* --- Tab 1: Summary --- */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
              <div className="lg:col-span-3"><Card tilt className="h-full">
                <CardHeader><h2 className="text-3xl font-bold text-gray-900 dark:text-white">Assessment Summary</h2></CardHeader>
                <CardContent><p className="text-lg text-gray-700 dark:text-gray-300">{summary}</p></CardContent>
              </Card></div>
              <div className="lg:col-span-2 space-y-6">
                {ml_predictions && ml_predictions.length > 0 && (
                  <Card>
                      <CardHeader><h3 className="text-xl font-bold text-gray-900 dark:text-white">ML Model Predictions</h3></CardHeader>
                      <CardContent>
                          <ul className="space-y-2">
                              {ml_predictions.slice(0, 3).map((p, i) => (
                                  <li key={i} className="flex justify-between items-center text-gray-700 dark:text-gray-300">
                                      <span>{p.label}</span>
                                      <span className="font-semibold text-primary dark:text-primary-400">{(p.score * 100).toFixed(1)}%</span>
                                  </li>
                              ))}
                          </ul>
                      </CardContent>
                  </Card>
                )}
                <Card tilt className="h-full">
                    <CardHeader><h2 className="text-3xl font-bold text-gray-900 dark:text-white">Key Strengths & Soft Skills</h2></CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={soft_skills_analysis}>
                            <PolarGrid stroke="rgba(150, 150, 150, 0.4)" />
                            <PolarAngleAxis dataKey="skill" tick={{ fill: 'currentColor', fontSize: 14 }} className="text-gray-700 dark:text-gray-300"/>
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="You" dataKey="score" stroke="#5865F2" fill="#5865F2" fillOpacity={0.6} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                </Card>
              </div>
            </div>

            {/* --- Tab 2: Career Matches --- */}
            <div className="space-y-6">
              {career_matches.map((match, index) => (
                isFreePlan && index > 0 ? (
                    <Card key={index} className="opacity-60">
                        <CardContent className="flex items-center justify-center p-10 text-center">
                            <LockIcon className="w-8 h-8 mr-4 text-pro"/>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Unlock this Career Match</h3>
                                <p className="text-gray-500 dark:text-gray-400">Upgrade to Pro to see all recommendations.</p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card key={index} tilt>
                    <CardContent>
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{match.career}</h3>
                            <p className="mt-2 text-gray-500 dark:text-gray-400">{match.description}</p>
                            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-800 dark:text-gray-200">
                                <span className="font-semibold">Avg. Salary: <span className="text-accent">{formatCurrency(match.avg_salary)}</span></span>
                                <span className="font-semibold">Education: {match.required_education}</span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">{(match.skills || []).map(skill => <span key={skill} className="bg-primary/20 text-primary-500 dark:text-primary-300 text-xs font-medium px-2.5 py-1 rounded-full">{skill}</span>)}</div>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center">
                            <p className="text-base font-medium mb-2">Skills Alignment</p>
                            <RadialProgress percentage={match.skill_alignment_score} />
                        </div>
                      </div>
                      {!isFreePlan && (
                        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-glow-border">
                          <h4 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Personalized Learning Hub</h4>
                          <div className="space-y-4">
                            {(match.learning_resources || []).map(res => (
                              <a href={res.url} target="_blank" rel="noopener noreferrer" key={res.title} className="flex items-center p-4 rounded-lg bg-gray-100/50 dark:bg-gray-900/50 hover:bg-gray-200/80 dark:hover:bg-gray-900/80 transition-colors">
                                <ResourceIcon type={res.type} />
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-white">{res.title}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{res.description}</p>
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-glow-border text-center">
                         <Button variant='secondary' onClick={() => handleStartSimulation(match.career)}>
                            Simulate a Day as a {match.career}
                         </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              ))}
              {isFreePlan && <UpgradePrompt />}
            </div>

            {/* --- Tab 3: Career Roadmap --- */}
            <div>
                {career_path_roadmap ? <InteractiveRoadmap roadmap={career_path_roadmap} /> : <p className="text-center py-8 text-gray-500 dark:text-gray-400">No career roadmap available for this profile.</p>}
            </div>

            {/* --- Tab 4: Suggested Colleges --- */}
            <div>
                <Card>
                    <CardHeader>
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Suggested Colleges</h2>
                    </CardHeader>
                    <CardContent className="space-y-10">
                        <div>
                            <h3 className="text-2xl font-bold mb-4 pb-2 border-b-2 border-primary/50 inline-block text-gray-900 dark:text-white">National (India)</h3>
                            {nationalColleges.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-6">
                                    {nationalColleges.map((college, index) => <CollegeCard key={index} college={college} />)}
                                </div>
                            ) : <p className="text-center py-8 text-gray-500 dark:text-gray-400">No national colleges suggested based on your profile.</p>}
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold mb-4 pb-2 border-b-2 border-primary/50 inline-block text-gray-900 dark:text-white">International</h3>
                            {internationalColleges.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-6">
                                    {internationalColleges.map((college, index) => <CollegeCard key={index} college={college} />)}
                                </div>
                            ) : <p className="text-center py-8 text-gray-500 dark:text-gray-400">No international colleges suggested based on your profile.</p>}
                        </div>
                    </CardContent>
                </Card>
            </div>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default ResultsPage;
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { generateJobPath } from '../services/geminiService';
import { JobRoadmap, JobPathStep } from '../types';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const ResourceIcon = ({ type }: { type: string }) => {
    const iconClass = "w-5 h-5 mr-3 text-primary-400 flex-shrink-0";
    if (type === 'Course') return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
    if (type === 'Certification') return <svg className={iconClass} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"/></svg>;
    if (type === 'Book') return <svg className={iconClass} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20v2H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v15H6.5A2.5 2.5 0 0 1 4 17Z"/></svg>;
    if (type === 'Video') return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
    if (type === 'Article') return <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
    return <svg className={iconClass} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>;
};


const RoadmapStep: React.FC<{ step: JobPathStep, index: number }> = ({ step, index }) => {
    return (
        <div className="relative pl-8 animate-stagger-in" style={{ animationDelay: `${index * 100}ms` }}>
            <div className="absolute left-0 top-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary ring-4 ring-white dark:ring-gray-900/40 z-10 text-white font-bold text-lg">
                {step.step}
            </div>
            <Card className="ml-4">
                <CardContent className="space-y-4">
                    <div>
                        <span className="bg-primary/20 text-primary-500 dark:text-primary-300 text-xs font-semibold px-2.5 py-1 rounded-full">{step.duration}</span>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-2">{step.title}</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">{step.description}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Key Skills</h4>
                        <div className="flex flex-wrap gap-2">
                            {step.key_skills.map(skill => <span key={skill} className="bg-accent/20 text-accent-600 dark:text-accent-300 text-xs font-medium px-2.5 py-1 rounded-full">{skill}</span>)}
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Recommended Resources</h4>
                        <div className="space-y-3">
                            {step.resources.map(res => (
                                <a href={res.url} target="_blank" rel="noopener noreferrer" key={res.title} className="flex items-center p-3 rounded-lg bg-gray-100/50 dark:bg-gray-900/50 hover:bg-gray-200/80 dark:hover:bg-glow transition-colors">
                                    <ResourceIcon type={res.type} />
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white leading-tight">{res.title}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{res.type}</p>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const JobPathPage: React.FC = () => {
    const { currentEducation, addHistoryEvent } = useAppContext();
    const [jobTitle, setJobTitle] = useState('');
    const [explicitPrompt, setExplicitPrompt] = useState('');
    const [jobRoadmap, setJobRoadmap] = useState<JobRoadmap | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGeneratePath = async () => {
        if (!jobTitle.trim()) {
            setError("Please enter a job title.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setJobRoadmap(null);

        try {
            const roadmap = await generateJobPath(jobTitle, currentEducation, explicitPrompt);
            setJobRoadmap(roadmap);
            await addHistoryEvent(`Generated job path for ${jobTitle}`, 'job_path');
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Failed to generate job path. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center animate-fade-in-up">
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Job Path Explorer</h1>
                <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">Enter your desired career and get a personalized step-by-step roadmap, powered by AI.</p>
            </div>

            <Card>
                <CardContent className="space-y-6 p-6">
                    <div>
                        <Input
                            id="job-title"
                            label="Desired Job Title"
                            value={jobTitle}
                            onChange={(e) => setJobTitle(e.target.value)}
                            placeholder="e.g., Data Scientist, UI/UX Designer, AI Engineer"
                            className="flex-grow !py-3 text-base"
                            onKeyPress={(e) => e.key === 'Enter' && handleGeneratePath()}
                        />
                    </div>
                     <div>
                        <label htmlFor="explicit-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Personalize Your Path (Optional)</label>
                        <textarea
                            id="explicit-prompt"
                            rows={3}
                            value={explicitPrompt}
                            onChange={(e) => setExplicitPrompt(e.target.value)}
                            placeholder="Tell me more about yourself or your goals. For example: 'I have a background in arts and want to switch to tech', 'I prefer remote work', 'Focus on open-source contributions.'"
                            className="block w-full px-4 py-2.5 border border-gray-300/50 rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white/50 dark:bg-gray-800/50 dark:border-gray-700/50 dark:placeholder-gray-400 dark:text-white transition-all duration-200"
                        />
                    </div>
                     <div className="flex justify-end pt-2">
                        <Button onClick={handleGeneratePath} isLoading={isLoading} size="lg" className="w-full sm:w-auto">
                            Generate Path
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {error && (
                <div className="text-center p-4 bg-red-500/10 text-red-500 rounded-lg">
                    {error}
                </div>
            )}
            
            {isLoading && (
                <div className="text-center py-10">
                    <div className="w-12 h-12 border-4 border-t-transparent border-primary rounded-full animate-spin mx-auto"></div>
                    <p className="mt-4 text-gray-500 dark:text-gray-400">Generating your personalized roadmap...</p>
                </div>
            )}

            {jobRoadmap && (
                <div className="animate-fade-in-up space-y-8">
                    <Card>
                        <CardHeader>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Your Roadmap to Becoming a {jobRoadmap.jobTitle}</h2>
                        </CardHeader>
                        <CardContent>
                             <p className="text-lg text-gray-600 dark:text-gray-300">{jobRoadmap.summary}</p>
                        </CardContent>
                    </Card>

                    <div className="relative">
                        <div className="absolute left-4 top-4 h-[calc(100%-2rem)] w-1 bg-gray-300 dark:bg-gray-700/50" aria-hidden="true"></div>
                        <div className="space-y-10">
                            {jobRoadmap.roadmap.map((step, index) => <RoadmapStep key={step.step} step={step} index={index} />)}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobPathPage;

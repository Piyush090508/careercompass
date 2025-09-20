import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';

// Icons for FeatureCards
const AssessmentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
const RoadmapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const CounselorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;

const StatCard = ({ value, label }: { value: string, label: string }) => (
    <div className="text-center">
        <p className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white tracking-tighter">{value}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest">{label}</p>
    </div>
);

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <Card tilt={true} className="p-6">
        <div className="mb-4 inline-block p-3 rounded-lg bg-gradient-to-br from-primary to-accent-500">
           {icon}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400">{description}</p>
    </Card>
);

const HowItWorksStep = ({ number, title, description }: { number: string, title: string, description: string }) => (
     <Card tilt className="text-center p-6">
        <div className="relative inline-block mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
               <span className="text-3xl font-bold text-brand-dark">{number}</span>
            </div>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400">{description}</p>
    </Card>
);

const successStories = [
    {
        quote: "CareerCompass helped me choose Science stream and find the perfect engineering college. The AI counselor answered all my doubts!",
        name: "Priya Sharma",
        title: "Class 12 Student, Delhi",
        avatar: "https://i.pravatar.cc/150?u=priya"
    },
    {
        quote: "The mock interview feature was a game-changer. I went into my first job interview with so much more confidence and landed the role!",
        name: "Rohan Verma",
        title: "B.Tech Graduate, Mumbai",
        avatar: "https://i.pravatar.cc/150?u=rohan"
    },
    {
        quote: "I was completely lost about my career path. The in-depth assessment gave me clarity and a roadmap to follow. Highly recommended!",
        name: "Anjali Mehta",
        title: "Commerce Student, Bangalore",
        avatar: "https://i.pravatar.cc/150?u=anjali"
    }
];

const IntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStory, setCurrentStory] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
        setCurrentStory(prev => (prev + 1) % successStories.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const story = successStories[currentStory];

  return (
    <div className="relative isolate overflow-hidden bg-transparent">
       {/* Animated Blob Background */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-white dark:bg-brand-dark">
          <div className="absolute top-1/4 left-0 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 dark:opacity-30 animate-blob"></div>
          <div className="absolute top-1/2 right-0 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 dark:opacity-30 animate-blob-2"></div>
          <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 dark:opacity-30 animate-blob-3"></div>
      </div>
      
       {/* Hero Section */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-8 flex items-center min-h-[calc(100vh-5rem)]">
        <div className="max-w-4xl text-center mx-auto">
          <div>
             <div className="inline-block bg-gray-100 dark:bg-gray-900/50 border border-gray-200 dark:border-glow-border rounded-full px-4 py-1.5 text-sm text-gray-700 dark:text-gray-300 mb-4 backdrop-blur-sm animate-fade-in-up">
                <span className="text-accent mr-2">✓</span> India's #1 AI Career Advisor
             </div>
             <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-7xl">
              <span className="glitch block" data-text="Your Perfect Career">Your Perfect Career</span>
              <span className="glitch shimmer-text animate-shimmer block" data-text="Starts Here" style={{ animationDelay: '0.1s' }}>Starts Here</span>
            </h1>
          </div>
          <div className="animate-fade-in-up" style={{ animationDelay: '1.5s' }}>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Discover your ideal career path with AI-powered assessments, personalized guidance, and comprehensive information about government colleges across India.
            </p>
          </div>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <button
                onClick={() => navigate('/auth')}
                className="glitch-button group relative inline-flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 px-32 py-4 text-lg font-bold text-white shadow-lg transition-transform duration-300 hover:scale-105"
            >
                <span className="relative">Start Free Assessment</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <StatCard value="10,000+" label="Students Guided" />
            <StatCard value="500+" label="Career Paths" />
            <StatCard value="98%" label="Satisfaction Rate" />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-screen-2xl mx-auto px-6 lg:px-8 py-24 sm:py-32">
        <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">Everything you need to find your path</h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Our AI-driven platform provides a comprehensive suite of tools.</p>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
                icon={<AssessmentIcon />}
                title="Personalized Assessments"
                description="Our AI analyzes your personality, interests, and skills to provide hyper-personalized career matches."
            />
            <FeatureCard 
                icon={<RoadmapIcon />}
                title="Career Roadmap"
                description="Get a step-by-step, actionable roadmap for your top career match, including key milestones and decision points."
            />
            <FeatureCard 
                icon={<CounselorIcon />}
                title="AI Counselor"
                description="Chat 24/7 with your AI mentor to get answers to all your career-related questions, based on your unique profile."
            />
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-gray-100 dark:bg-gray-950/50 py-24 sm:py-32">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">Simple Steps to a Clear Future</h2>
                <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Our process is designed to be simple, insightful, and effective.</p>
            </div>
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                <HowItWorksStep number="01" title="Take the Assessment" description="Answer a series of intuitive questions about your personality, interests, and working style." />
                <HowItWorksStep number="02" title="Receive Your Report" description="Our AI analyzes your answers and generates a detailed report with career matches and a roadmap." />
                <HowItWorksStep number="03" title="Explore & Plan" description="Use your report and our AI counselor to explore options, find colleges, and plan your next steps." />
            </div>
        </div>
      </section>

      {/* Success Stories Section */}
      <section id="success-stories" className="max-w-screen-2xl mx-auto px-6 lg:px-8 py-24 sm:py-32">
        <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">Success Stories</h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">See how we've helped students and graduates find their calling.</p>
        </div>
        <div className="mt-16 max-w-3xl mx-auto">
            <Card className="p-8 relative overflow-hidden">
                <div className="transition-opacity duration-500 ease-in-out">
                    <blockquote className="text-center text-xl font-medium leading-8 text-gray-900 dark:text-white">
                        <p>“{story.quote}”</p>
                    </blockquote>
                    <figcaption className="mt-8 flex items-center justify-center space-x-3">
                        <img className="h-10 w-10 rounded-full" src={story.avatar} alt={story.name} />
                        <div className="text-sm">
                            <div className="font-semibold text-gray-900 dark:text-white">{story.name}</div>
                            <div className="text-gray-600 dark:text-gray-400">{story.title}</div>
                        </div>
                    </figcaption>
                </div>
            </Card>
        </div>
      </section>
    </div>
  );
};

export default IntroPage;
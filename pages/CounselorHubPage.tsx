import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card, { CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';

// Icons
const TextCounselorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>;
const VoiceCounselorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>;

const CounselorHubPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col h-full items-center justify-center animate-fade-in-up p-4">
            <div className="text-center mb-12">
                <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white">Choose Your Counselor</h1>
                <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
                    Select how you'd like to interact with your personal AI guide. Both are powered by the same advanced AI, tailored to your assessment results.
                </p>
            </div>
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
                {/* AI Mentor Card */}
                {/* Fix: Refactored to use onClick on Card directly, removing wrapper div. */}
                <Card tilt onClick={() => navigate('/text-counselor')} className="cursor-pointer group p-6 h-full text-center flex flex-col items-center justify-center hover:border-primary">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110 text-white">
                       <TextCounselorIcon />
                    </div>
                    <h2 className="text-3xl font-semibold text-gray-900 dark:text-white">AI Mentor</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 flex-grow">
                        Engage in a detailed text-based chat. Perfect for reviewing complex information and saving conversations.
                    </p>
                    <Button variant="secondary" className="mt-6">Start Chatting</Button>
                </Card>

                {/* Aura Voice AI Card */}
                {/* Fix: Refactored to use onClick on Card directly, removing wrapper div. */}
                <Card tilt onClick={() => navigate('/voice-counselor')} className="cursor-pointer group p-6 h-full text-center flex flex-col items-center justify-center hover:border-accent">
                     <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110 text-white">
                       <VoiceCounselorIcon />
                    </div>
                    <h2 className="text-3xl font-semibold text-gray-900 dark:text-white">Aura Voice AI</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 flex-grow">
                        Have a natural, hands-free conversation with your AI guide. Ideal for quick questions and brainstorming aloud.
                    </p>
                    <Button variant="secondary" className="mt-6">Start Talking</Button>
                </Card>
            </div>
        </div>
    );
};

export default CounselorHubPage;
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { getConversationalCounselorResponse } from '../services/geminiService';
import { ChatMessage } from '../types';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useTypingEffect } from '../hooks/useTypingEffect';

// --- Icons ---
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>;
const LockIcon = ({className = ''}: {className?: string}) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const ThumbsUpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 18.236V6.764l3.12-3.12A2 2 0 0111.536 3h.015a2 2 0 011.414.586l2.828 2.828a2 2 0 01.586 1.414v2.172z" /></svg>;
const ThumbsDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.738 3h4.017c.163 0 .326.02.485.06L17 5.764v11.472l-3.12 3.12A2 2 0 0112.464 21h-.015a2 2 0 01-1.414-.586l-2.828-2.828a2 2 0 01-.586-1.414v-2.172z" /></svg>;
const CareerMatchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const CollegeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>;
const BrainIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>;
const QuestionMarkIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;


const TypingMessage: React.FC<{ text: string }> = ({ text }) => {
    const displayedText = useTypingEffect(text, 25);
    const showCursor = displayedText.length < text.length;

    return (
        <p className="whitespace-pre-wrap leading-relaxed">
            {displayedText}
            {showCursor && <span className="inline-block w-0.5 h-5 bg-current align-text-bottom ml-1 animate-pulse"></span>}
        </p>
    );
};


const AICounselorPage: React.FC = () => {
  const { 
    assessmentResults, 
    user, 
    subscriptionPlan, 
    addHistoryEvent, 
    history,
    academicsData,
    aptitudeTestScore,
    currentEducation
  } = useAppContext();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedbackState, setFeedbackState] = useState<Record<number, 'good' | 'bad' | null>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isFreePlan = subscriptionPlan === 'Free';

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        const scrollHeight = textareaRef.current.scrollHeight;
        textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    if (!assessmentResults) {
      navigate('/dashboard');
      return;
    }
    
    if (isFreePlan) {
      setMessages([
        { role: 'model', parts: [{ text: `Hi ${user?.name}! I'm Compass AI, your AI Mentor. I've reviewed your assessment. How can I help you today?` }] },
        { role: 'user', parts: [{ text: 'Tell me more about the UI/UX Designer role.'}]},
        { role: 'model', parts: [{ text: 'Of course! A UI/UX Designer focuses on creating user-friendly and visually appealing digital products. Based on your creativity and problem-solving skills, it could be a great fit. Upgrade to Pro to continue this conversation!'}]}
      ]);
    } else {
        const initialMessage: ChatMessage = {
            role: 'model',
            parts: [{ text: `Hi ${user?.name}! I'm Compass AI, your AI Mentor. I've reviewed your assessment. How can I help you today?`}]
        };
        setMessages([initialMessage]);
        if (!history.some(e => e.icon === 'chat')) {
          addHistoryEvent('Started Chat with AI Mentor', 'chat');
        }
    }
  }, [assessmentResults, navigate, user, subscriptionPlan, isFreePlan, addHistoryEvent, history]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (messageOverride?: string) => {
    const messageToSend = messageOverride || input;
    if (!messageToSend.trim() || isFreePlan || !assessmentResults) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: messageToSend }] };
    const newHistory = [...messages, userMessage];

    if (!messageOverride) {
        setInput('');
    }
    setIsLoading(true);

    try {
      setMessages(newHistory); 
      
      const responseText = await getConversationalCounselorResponse(
          newHistory, 
          assessmentResults,
          academicsData,
          aptitudeTestScore,
          currentEducation
      );
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText }] };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: 'Sorry, I encountered an error. Please try again.' }] };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const conversationStarters = [
    {
      icon: <CareerMatchIcon />,
      title: "Deep Dive into Careers",
      description: "Explore your top career matches in more detail.",
      prompt: "Tell me more about my top career match.",
    },
    {
      icon: <CollegeIcon />,
      title: "College Planning",
      description: "Get advice on choosing colleges and applications.",
      prompt: "Suggest some colleges for my top career match.",
    },
    {
      icon: <BrainIcon />,
      title: "Skill Development",
      description: "Ask for a learning plan for a specific skill.",
      prompt: "What skills should I focus on for my top career match, and how can I learn them?",
    },
    {
      icon: <QuestionMarkIcon />,
      title: "Ask Something Else",
      description: "Have a specific question? Ask away!",
      prompt: "", // This one will just focus the input
    },
];

const handleTopicCardClick = (prompt: string) => {
    if (!prompt.trim()) {
        textareaRef.current?.focus();
        return;
    }
    let finalPrompt = prompt;
    if (assessmentResults?.career_matches?.[0]?.career) {
        finalPrompt = finalPrompt.replace(/my top career match/g, `the ${assessmentResults.career_matches[0].career} role`);
    }
    handleSend(finalPrompt);
};

  const handleClearChat = () => {
    if (isFreePlan || messages.length <= 1) return;
    if (window.confirm('Are you sure you want to clear the entire chat history?')) {
      const initialMessage: ChatMessage = {
        role: 'model',
        parts: [{ text: `Hi ${user?.name}! I'm Compass AI, your AI Mentor. I've reviewed your assessment. How can I help you today?` }],
      };
      setMessages([initialMessage]);
    }
  };
  
  const handleFeedback = (index: number, feedback: 'good' | 'bad') => {
    setFeedbackState(prev => ({ ...prev, [index]: feedback }));
    // In a real app, you might send this feedback to a server
  };

  return (
    <div className="flex h-full flex-col max-w-4xl mx-auto w-full">
      <Card className="flex-1 flex flex-col w-full relative">
        <div className="p-4 border-b border-gray-200 dark:border-glow-border flex-shrink-0 flex items-center justify-center relative">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">AI Mentor</h1>
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <button
              onClick={handleClearChat}
              disabled={isFreePlan || messages.length <= 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Clear chat history"
            >
              Clear Chat
            </button>
          </div>
        </div>
        
        {isFreePlan && (
          <div className="absolute inset-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md flex flex-col items-center justify-center text-center p-8 z-10 animate-fade-in rounded-2xl">
            <LockIcon className="w-12 h-12 mb-4 text-pro" />
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Unlock Your Personal AI Counselor</h2>
            <p className="text-gray-600 dark:text-gray-300 mt-2 max-w-sm">Get 24/7 access to personalized advice based on your assessment results. Upgrade to the Pro plan to start chatting.</p>
            <Button onClick={() => navigate('/pricing')} size="lg" className="mt-6 bg-pro hover:shadow-pro/30 focus-visible:ring-pro">Upgrade to Pro</Button>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-6 relative">
          {messages.map((msg, index) => {
            const isLastMessage = index === messages.length - 1;
            const isModelMessage = msg.role === 'model';
            const applyTypingEffect = isLastMessage && isModelMessage && !isLoading;
            
            return (
                <div key={index} className={`flex items-end gap-2 animate-fade-in-up group ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'model' && (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold flex-shrink-0 text-lg">
                      AI
                    </div>
                  )}
                  <div className={`max-w-md lg:max-w-lg p-4 rounded-2xl shadow-md ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-gray-200/60 dark:bg-gray-800/60 backdrop-blur-sm text-gray-800 dark:text-gray-100 rounded-bl-none'}`}>
                    {applyTypingEffect ? <TypingMessage text={msg.parts[0].text} /> : <p className="whitespace-pre-wrap leading-relaxed">{msg.parts[0].text}</p>}
                  </div>
                   {msg.role === 'model' && (
                        <div className="flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity self-center">
                            <button onClick={() => handleFeedback(index, 'good')} className={`p-1.5 rounded-full ${feedbackState[index] === 'good' ? 'bg-green-500/30 text-green-500' : 'hover:bg-gray-300 dark:hover:bg-gray-700'}`}>
                                <ThumbsUpIcon />
                            </button>
                            <button onClick={() => handleFeedback(index, 'bad')} className={`p-1.5 rounded-full ${feedbackState[index] === 'bad' ? 'bg-red-500/30 text-red-500' : 'hover:bg-gray-300 dark:hover:bg-gray-700'}`}>
                                <ThumbsDownIcon />
                            </button>
                        </div>
                    )}
                   {msg.role === 'user' && (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0 text-lg">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
            )
          })}

          {messages.length <= 1 && !isLoading && !isFreePlan && (
              <div className="flex flex-col items-center justify-center p-4 animate-fade-in-up">
                  <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">How can I help you explore your career?</h2>
                      <p className="text-gray-500 dark:text-gray-400">Choose a topic or type your own question below.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl w-full">
                      {conversationStarters.map((starter) => (
                          <div key={starter.title} onClick={() => handleTopicCardClick(starter.prompt)} className="cursor-pointer group">
                              <Card className="p-4 h-full hover:border-primary transition-colors hover:-translate-y-1">
                                  <div className="flex items-center space-x-3">
                                      <div className="p-2 bg-primary/20 text-primary-500 dark:text-primary-300 rounded-lg">
                                          {starter.icon}
                                      </div>
                                      <div>
                                          <h3 className="font-semibold text-gray-900 dark:text-white">{starter.title}</h3>
                                          <p className="text-sm text-gray-500 dark:text-gray-400">{starter.description}</p>
                                      </div>
                                  </div>
                              </Card>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {isLoading && (
            <div className="flex items-end gap-3 justify-start animate-fade-in-up">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold flex-shrink-0 text-lg">
                  AI
                </div>
              <div className="max-w-xs p-4 rounded-2xl rounded-bl-none bg-gray-200 dark:bg-gray-800">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-glow-border">
          <div className="flex items-end space-x-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && (e.preventDefault(), handleSend())}
              placeholder={isFreePlan ? 'Upgrade to Pro to send messages' : 'Ask about your results...'}
              className="flex-1 w-full px-4 py-2.5 border border-gray-300 dark:border-glow-border rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-glow-primary sm:text-sm bg-white/50 dark:bg-gray-900/50 text-gray-900 dark:text-white transition-all duration-200 resize-none max-h-40"
              disabled={isLoading || isFreePlan}
              aria-label="Chat input"
            />
            <button
                onClick={() => handleSend()}
                disabled={isLoading || isFreePlan || !input.trim()}
                className="flex-shrink-0 w-11 h-11 rounded-lg bg-primary text-white flex items-center justify-center transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
                aria-label="Send message"
            >
               {isLoading ? (
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <SendIcon />
                )}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AICounselorPage;
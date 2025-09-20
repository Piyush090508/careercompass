import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { sendInterviewResponse } from '../services/geminiService';
import { ChatMessage } from '../types';
import Button from '../components/ui/Button';
import Card, { CardContent, CardHeader } from '../components/ui/Card';

const CopyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"></polyline></svg>;

const MockInterviewPage: React.FC = () => {
  const { assessmentResults, subscriptionPlan, addHistoryEvent, interviewChatHistories, updateInterviewChat } = useAppContext();
  const navigate = useNavigate();
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedState, setCopiedState] = useState<{type: string, index: number} | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (subscriptionPlan !== 'Ultra') {
      navigate('/pricing');
      return;
    }
    if (!assessmentResults) {
      navigate('/dashboard');
    }
  }, [assessmentResults, navigate, subscriptionPlan]);

  // Sync local message state when selectedCareer or context changes
  useEffect(() => {
    if (selectedCareer) {
        setMessages(interviewChatHistories[selectedCareer] || []);
    }
  }, [selectedCareer, interviewChatHistories]);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCopy = (text: string, type: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
        setCopiedState({ type, index });
        setTimeout(() => setCopiedState(null), 2000);
    });
  };

  const handleStartInterview = async (career: string) => {
    setSelectedCareer(career);
    const existingHistory = interviewChatHistories[career];

    if (!existingHistory || existingHistory.length === 0) {
        setIsLoading(true);
        addHistoryEvent(`Started Mock Interview for ${career}`, 'interview');
        
        // Get the first question
        const initialHistory: ChatMessage[] = [{ role: 'user', parts: [{ text: "Let's begin." }] }];
        const initialResponse = await sendInterviewResponse(initialHistory, career);
        
        const firstQuestion: ChatMessage = { role: 'model', parts: [{ text: initialResponse.question }] };
        updateInterviewChat(career, [firstQuestion]);
        setIsLoading(false);
    }
  };
  
  const handleSend = async () => {
    if (!input.trim() || !selectedCareer) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
    const currentHistory = interviewChatHistories[selectedCareer] || [];
    const newHistory = [...currentHistory, userMessage];
    
    setMessages(newHistory); // Optimistic UI update
    setInput('');
    setIsLoading(true);

    try {
      const { feedback, question } = await sendInterviewResponse(newHistory, selectedCareer);
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: question }], feedback: feedback || undefined };
      updateInterviewChat(selectedCareer, [...newHistory, modelMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: 'Sorry, I encountered an error. Let\'s try that again.' }] };
      updateInterviewChat(selectedCareer, [...newHistory, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedCareer) {
    return (
      <div className="flex justify-center">
        <div className="w-full max-w-2xl animate-fade-in-up text-center">
          <Card>
            <CardHeader>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Mock Interview</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Select a career from your results to start practicing.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {assessmentResults?.career_matches.map(match => (
                <Button key={match.career} size="lg" className="w-full" onClick={() => handleStartInterview(match.career)}>
                  Practice for {match.career}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col bg-white/50 dark:bg-gray-900/50 backdrop-blur-lg rounded-2xl border border-gray-200 dark:border-white/10 max-w-4xl mx-auto w-full">
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex-shrink-0 flex items-center justify-between">
         <Button variant="ghost" size="sm" onClick={() => setSelectedCareer(null)}>&larr; Change Career</Button>
        <h1 className="text-xl font-bold text-center text-gray-900 dark:text-white">Mock Interview: {selectedCareer}</h1>
        <div className="w-28"></div> {/* Spacer */}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-6">
        {messages.map((msg, index) => (
          <div key={index} className={`flex flex-col items-start gap-3 animate-fade-in-up ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`flex items-end gap-3 w-full group ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'model' && (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-500 to-primary flex items-center justify-center text-white font-bold flex-shrink-0 text-lg">AI</div>
              )}
               {msg.role === 'user' && (
                <button onClick={() => handleCopy(msg.parts[0].text, 'message', index)} className="p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {copiedState?.type === 'message' && copiedState?.index === index ? <CheckIcon /> : <CopyIcon />}
                </button>
              )}
              <div className={`max-w-md lg:max-w-lg p-4 rounded-2xl shadow-md ${msg.role === 'user' ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-none' : 'bg-gray-200/60 dark:bg-gray-800/60 backdrop-blur-sm text-gray-800 dark:text-gray-100 rounded-bl-none'}`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.parts[0].text}</p>
              </div>
               {msg.role === 'model' && (
                <button onClick={() => handleCopy(msg.parts[0].text, 'message', index)} className="p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {copiedState?.type === 'message' && copiedState?.index === index ? <CheckIcon /> : <CopyIcon />}
                </button>
              )}
            </div>
            {msg.feedback && (
                <div className="max-w-md lg:max-w-lg p-3 rounded-xl bg-green-100/50 dark:bg-green-900/40 border border-green-500/30 ml-12 animate-fade-in group relative">
                    <button onClick={() => handleCopy(msg.feedback!, 'feedback', index)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100">
                         {copiedState?.type === 'feedback' && copiedState?.index === index ? <CheckIcon /> : <CopyIcon />}
                    </button>
                    <p className="font-semibold text-sm text-green-800 dark:text-green-300">Feedback:</p>
                    <p className="text-sm text-green-700 dark:text-green-200 whitespace-pre-wrap">{msg.feedback}</p>
                </div>
            )}
          </div>
        ))}
        {isLoading && !messages.some(m => m.role === 'model') && (
            <div className="flex items-end gap-3 justify-start animate-fade-in-up">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-500 to-primary flex items-center justify-center text-white font-bold flex-shrink-0 text-lg">AI</div>
                <div className="max-w-xs p-4 rounded-2xl rounded-bl-none bg-gray-200 dark:bg-gray-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Preparing your first question...</p>
                </div>
            </div>
        )}
        {isLoading && messages.length > 0 && (
           <div className="flex items-end gap-3 justify-start animate-fade-in-up">
             <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-500 to-primary flex items-center justify-center text-white font-bold flex-shrink-0 text-lg">AI</div>
            <div className="max-w-xs p-4 rounded-2xl rounded-bl-none bg-gray-200 dark:bg-gray-800">
               <div className="flex items-center space-x-2">
                 <span className="text-sm text-gray-500 dark:text-gray-400">Compass AI is typing...</span>
                 <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse"></div>
                 <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                 <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
               </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-gray-100/60 dark:bg-gray-950/60 backdrop-blur-lg rounded-b-2xl">
        <div className="flex items-start space-x-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && (e.preventDefault(), handleSend())}
            placeholder="Type your answer..."
            className="block w-full px-4 py-2.5 border border-gray-300/50 rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white/50 dark:bg-gray-800/50 dark:border-gray-700/50 dark:placeholder-gray-400 text-gray-900 dark:text-white transition-all duration-200 resize-none"
            rows={2}
            disabled={isLoading}
          />
          <Button onClick={handleSend} isLoading={isLoading} size="md" className="h-[46px]">Send</Button>
        </div>
      </div>
    </div>
  );
};

export default MockInterviewPage;
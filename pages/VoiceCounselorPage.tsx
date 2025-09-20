import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useSpeech } from '../hooks/useSpeech';
import { getConversationalCounselorResponse } from '../services/geminiService';
import { ChatMessage } from '../types';
import Button from '../components/ui/Button';
import { useTypingEffect } from '../hooks/useTypingEffect';
import Card, { CardContent } from '../components/ui/Card';

const LockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;

const AiSisIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 11.5L5 21h14l-3-9.5H8z" />
  </svg>
);


const AiBroIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;


const VoiceCounselorPage: React.FC = () => {
  const navigate = useNavigate();
  const { assessmentResults, user, subscriptionPlan, academicsData, aptitudeTestScore, currentEducation } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<'female' | 'male'>('female');
  const [view, setView] = useState<'initial' | 'selection' | 'session'>('selection');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const transcriptHandlerRef = useRef(async (transcript: string) => {});
  
  const { isListening, isSpeaking, supported, startListening, stop, speak } = useSpeech({ 
    onTranscript: (transcript) => transcriptHandlerRef.current(transcript)
  });
  
  const handleTranscript = useCallback(async (transcript: string) => {
    if (!transcript.trim() || !assessmentResults) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: transcript }] };
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setIsThinking(true);

    try {
      const responseText = await getConversationalCounselorResponse(newHistory, assessmentResults, academicsData, aptitudeTestScore, currentEducation);
      const playAudio = await speak(responseText, selectedVoice);
      
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText }] };
      setMessages(prev => [...prev, modelMessage]);
      playAudio();
    } catch (error) {
      console.error(error);
      const errorMessage = 'Sorry, I encountered an error. Please try again.';
      const playErrorAudio = await speak(errorMessage, selectedVoice);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: errorMessage }] }]);
      playErrorAudio();
    } finally {
      setIsThinking(false);
    }
  }, [messages, assessmentResults, speak, selectedVoice, academicsData, aptitudeTestScore, currentEducation]);

  useEffect(() => {
    transcriptHandlerRef.current = handleTranscript;
  }, [handleTranscript]);

  useEffect(() => {
    if (subscriptionPlan !== 'Ultra') {
      navigate('/pricing');
      return;
    }
    if (!assessmentResults) {
      navigate('/dashboard');
    }
  }, [assessmentResults, navigate, subscriptionPlan]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSelectAndStart = async (voicePreference: 'female' | 'male') => {
    setSelectedVoice(voicePreference);
    setView('session');
    
    if (messages.length === 0) {
      const personaName = voicePreference === 'male' ? 'AI Bro' : 'AI Sis';
      const initialText = `Hi ${user?.name}! I'm your ${personaName}. I have your full report here. Press the orb and ask me anything about your career path.`;
      
      const playInitialAudio = await speak(initialText, voicePreference);
      
      const initialMessage: ChatMessage = { role: 'model', parts: [{ text: initialText }] };
      setMessages([initialMessage]);
      playInitialAudio();
    }
  };


  const orbState = isListening ? 'listening' : isSpeaking ? 'speaking' : isThinking ? 'thinking' : 'idle';

  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  const isLastMessageFromModel = lastMessage?.role === 'model';
  const textToType = isLastMessageFromModel ? (lastMessage?.parts[0].text || '') : '';
  const typedText = useTypingEffect(textToType, 40);

  const textToShow = isLastMessageFromModel ? typedText : (lastMessage?.parts[0].text || '');
  const showCursor = isLastMessageFromModel && typedText.length < (lastMessage?.parts[0].text || '').length;

  if (subscriptionPlan !== 'Ultra') {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center p-8 z-10 animate-fade-in rounded-2xl">
        <LockIcon />
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mt-4">Unlock the Voice AI Counselor</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2 max-w-sm">Experience the future of career guidance with real-time voice conversations. Upgrade to the Ultra plan to begin.</p>
        <Button onClick={() => navigate('/pricing')} size="lg" className="mt-6 bg-ultra text-black hover:shadow-ultra/30 focus-visible:ring-ultra">Upgrade to Ultra</Button>
      </div>
    );
  }

  if (!supported) {
      return <div className="text-center p-8 text-gray-900 dark:text-white">Sorry, your browser does not support the Web Speech API. Please try Chrome or Edge.</div>
  }
  
  if (view === 'initial') {
    return (
      <div className="flex flex-col h-[calc(100vh-6rem)] items-center justify-center animate-fade-in-up p-4">
        <Card className="w-full max-w-lg text-center">
            <CardContent className="p-8 md:p-12">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">Aura Voice AI</h1>
                <p className="mt-4 text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                    Engage in a real-time conversation with your personal AI career guide. Speak naturally, ask questions, and receive spoken advice instantly.
                </p>
                <div className="mt-8">
                    <Button onClick={() => setView('selection')} size="lg" variant="cta">
                        Start Conversation
                    </Button>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'selection') {
     return (
        <div className="flex flex-col h-[calc(100vh-6rem)] items-center justify-center animate-fade-in-up p-4">
            <Card className="w-full max-w-2xl text-center">
                <CardContent className="p-8 md:p-12">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Choose Your Counselor</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-8">Select a persona you'd like to talk to.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Fix: Refactored to use onClick on Card directly, removing wrapper div and obsolete comment. */}
                        <Card tilt onClick={() => handleSelectAndStart('female')} className="cursor-pointer group p-6 hover:border-primary">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110">
                                <AiSisIcon />
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">AI Sis</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-2">A friendly and encouraging guide for your career journey.</p>
                        </Card>
                        {/* Fix: Refactored to use onClick on Card directly, removing wrapper div and obsolete comment. */}
                        <Card tilt onClick={() => handleSelectAndStart('male')} className="cursor-pointer group p-6 hover:border-primary">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110">
                                <AiBroIcon />
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">AI Bro</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-2">A straightforward and supportive buddy to help you out.</p>
                        </Card>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }


  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] max-w-4xl mx-auto w-full">
      <div className="flex-1 flex flex-col items-center justify-end p-4 relative overflow-hidden">
        <div ref={messagesEndRef} className="absolute bottom-0 left-0 w-full p-4 flex flex-col justify-end text-center min-h-[100px]">
          {lastMessage && 
              <p className={`text-2xl font-semibold text-gray-900 dark:text-white transition-opacity duration-500 dark:[text-shadow:0_0_15px_rgba(255,255,255,0.3)] ${isListening || isSpeaking || isThinking ? 'opacity-40' : 'opacity-100'}`}>
                  {textToShow}
                  {showCursor && <span className="inline-block w-1 h-8 bg-gray-900 dark:bg-white ml-2 align-bottom animate-pulse"></span>}
              </p>
          }
        </div>
      </div>
      <div className="py-4 flex-shrink-0 flex flex-col items-center justify-center space-y-2">
         <div className="relative w-40 h-40 flex items-center justify-center">
            {orbState === 'speaking' && (
              <>
                <div className="absolute w-full h-full rounded-full bg-accent/20 animate-orb-radiate" style={{animationDelay: '0s'}}></div>
                <div className="absolute w-full h-full rounded-full bg-accent/20 animate-orb-radiate" style={{animationDelay: '0.5s'}}></div>
              </>
            )}
            {orbState === 'thinking' && (
                <div className="absolute w-full h-full rounded-full bg-gradient-to-br from-pro to-purple-400 animate-orb-swirl"></div>
            )}
             {orbState === 'listening' && (
                <>
                  <div className="absolute w-full h-full rounded-full bg-red-500/30 animate-orb-wave" style={{animationDelay: '0s'}}></div>
                  <div className="absolute w-full h-full rounded-full bg-red-500/30 animate-orb-wave" style={{animationDelay: '1s'}}></div>
                </>
            )}
            <button 
              onClick={startListening} 
              disabled={isListening || isThinking}
              className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent transition-all duration-300 ease-in-out flex items-center justify-center text-white/80 shadow-2xl shadow-black/50 z-10 animate-orb-pulse"
              style={{
                boxShadow: `0 0 20px ${
                  orbState === 'listening' ? '#ef4444' : 
                  orbState === 'speaking' ? '#57F287' : 
                  '#5865F2'
                }`
              }}
              aria-label="Start Listening"
            >
              <div className="w-28 h-28 rounded-full bg-gray-50 dark:bg-brand-dark flex items-center justify-center">
                 <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                    {/* Inner glowing core */}
                 </div>
              </div>
            </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 h-5">
            {isListening && 'Listening...'}
            {isSpeaking && 'Speaking...'}
            {isThinking && 'Thinking...'}
            {!isListening && !isSpeaking && !isThinking && 'Press the orb to speak'}
        </p>
        <div className="h-10 flex items-center justify-center">
          {(isListening || isSpeaking) && (
            <Button variant="secondary" size="sm" onClick={stop} className="animate-fade-in">
              Stop
            </Button>
          )}
        </div>
        <div className="flex items-center space-x-2 bg-gray-200 dark:bg-gray-900/50 p-1 rounded-lg">
            <button onClick={() => setSelectedVoice('female')} className={`px-4 py-1.5 text-sm rounded-md transition-colors ${selectedVoice === 'female' ? 'bg-primary text-white' : 'text-gray-600 dark:text-gray-400'}`}>AI Sis</button>
            <button onClick={() => setSelectedVoice('male')} className={`px-4 py-1.5 text-sm rounded-md transition-colors ${selectedVoice === 'male' ? 'bg-primary text-white' : 'text-gray-600 dark:text-gray-400'}`}>AI Bro</button>
        </div>
      </div>
    </div>
  );
};

export default VoiceCounselorPage;
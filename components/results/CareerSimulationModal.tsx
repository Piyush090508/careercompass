import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../../types';
import { sendSimulationMessage } from '../../services/geminiService';
import Card, { CardContent } from '../ui/Card';
import Button from '../ui/Button';

interface CareerSimulationModalProps {
  careerName: string;
  isOpen: boolean;
  onClose: () => void;
}

const CareerSimulationModal: React.FC<CareerSimulationModalProps> = ({ careerName, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      const startSimulation = async () => {
        setIsLoading(true);
        setMessages([]);
        try {
          const initialResponse = await sendSimulationMessage([], careerName);
          const initialMessage: ChatMessage = { role: 'model', parts: [{ text: initialResponse }] };
          setMessages([initialMessage]);
        } catch (error) {
            console.error("Error starting simulation:", error);
            const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, I couldn't start the simulation. Please try again later." }] };
            setMessages([errorMessage]);
        } finally {
            setIsLoading(false);
        }
      };
      startSimulation();
    }
  }, [isOpen, careerName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await sendSimulationMessage(newHistory, careerName);
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText }] };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Error sending simulation message:", error);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, an error occurred. Please try again." }] };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gray-950 bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
      <Card className="max-w-2xl w-full mx-4 flex flex-col h-[80vh]" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-200 dark:border-glow-border flex-shrink-0 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Simulating a Day as a {careerName}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-end gap-2 animate-fade-in-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold flex-shrink-0">
                  AI
                </div>
              )}
              <div className={`max-w-md lg:max-w-lg p-3 rounded-lg shadow-md ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-800/60 text-gray-800 dark:text-gray-100'}`}>
                <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
             <div className="flex items-end gap-2 justify-start">
               <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold flex-shrink-0">
                  AI
                </div>
               <div className="max-w-xs p-3 rounded-lg bg-gray-200 dark:bg-gray-800">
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
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isLoading && (e.preventDefault(), handleSend())}
              placeholder="What do you do next?"
              className="flex-1 w-full px-4 py-2 border border-gray-300 dark:border-glow-border rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-glow-primary sm:text-sm bg-white/50 dark:bg-gray-900/50 text-gray-900 dark:text-white"
              disabled={isLoading}
            />
            <Button onClick={handleSend} disabled={isLoading || !input.trim()}>Send</Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CareerSimulationModal;

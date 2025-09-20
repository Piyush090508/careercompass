import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const EyeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
    </svg>
);

const EyeOffIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
);


const ConfirmationModal: React.FC<{ email: string; onClose: () => void }> = ({ email, onClose }) => (
  <div className="fixed inset-0 bg-gray-950 bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
    <Card className="max-w-sm w-full mx-4">
      <CardContent className="text-center p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50 mb-4 border border-green-300 dark:border-green-500/50">
          <svg className="h-6 w-6 text-green-600 dark:text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Confirm Your Email</h3>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          We've sent a confirmation link to <strong>{email}</strong>. Please click the link in the email to activate your account.
        </p>
        <div className="mt-6">
          <Button onClick={onClose} className="w-full">
            Okay, I'll check my email
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
);


const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [currentEducation, setCurrentEducation] = useState('');
  const [educationDetails, setEducationDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const navigate = useNavigate();

  const educationLevels = [
    'Pre-High School (Below 10th)',
    '10th Grade',
    '11th Grade',
    '12th Grade',
    'Undergraduate - 1st Year',
    'Undergraduate - 2nd Year',
    'Undergraduate - 3rd Year',
    'Undergraduate - 4th Year',
    'Postgraduate Student',
    'Working Professional',
    'Other'
  ];
  
  const highSchoolLevels = [
    'Pre-High School (Below 10th)',
    '10th Grade',
    '11th Grade',
    '12th Grade',
  ];

  const showEducationDetailsInput = currentEducation && !highSchoolLevels.includes(currentEducation);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password || (!isLogin && (!name || !currentEducation || (showEducationDetailsInput && !educationDetails)))) {
      setError('Please fill in all fields');
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      let authError;
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
        authError = error;
      } else {
        let finalEducation = currentEducation;
        if (showEducationDetailsInput && educationDetails.trim()) {
            finalEducation = `${currentEducation} - ${educationDetails.trim()}`;
        }
        
        const { error } = await supabase.auth.signUp({ 
            email: trimmedEmail, 
            password,
            options: {
                data: {
                    name: name,
                    current_education: finalEducation,
                }
            }
        });
        authError = error;
      }
      
      if (authError) {
          throw authError;
      }

      if (!isLogin) {
          setShowConfirmationModal(true);
      } else {
         navigate('/dashboard');
      }

    } catch (err: any) {
        console.error("Authentication Error:", err);
        setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowConfirmationModal(false);
    setIsLogin(true); // Switch to login view
    setPassword(''); // Clear password for security
  };
  
  return (
    <>
      {showConfirmationModal && <ConfirmationModal email={email} onClose={handleCloseModal} />}
      <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden">
        
        {/* Animated Gradient Background */}
        <div 
          className="absolute inset-0 -z-10 animate-gradient-bg bg-[linear-gradient(135deg,hsl(210,80%,98%),hsl(230,100%,95%),hsl(280,100%,96%),hsl(210,100%,90%))] dark:bg-none dark:bg-black"
          style={{ backgroundSize: '400% 400%' }}
        ></div>

        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            {/* Left Column: Animated Title */}
            <div className="text-center md:text-left flex flex-col items-center md:items-start justify-center">
                <h1 className="w-fit text-5xl sm:text-7xl font-bold text-gray-900 dark:text-white font-dancing-script overflow-hidden whitespace-nowrap border-r-2 border-r-gray-500/75 dark:border-r-white/75 animate-typing-blink mx-auto md:mx-0">
                    Career Compass
                </h1>
                <p className="text-gray-600 dark:text-white/40 text-lg mt-4 max-w-md mx-auto md:mx-0 opacity-0 animate-fade-in" style={{ animationDelay: '4.5s' }}>
                    Your AI-powered guide to a successful future.
                </p>
            </div>
            
            {/* Right Column: Auth Form */}
            <div className="w-full max-w-md mx-auto md:mx-0 opacity-0 animate-form-slide-in z-10">
              <Card>
                <CardHeader>
                  <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white">
                    {isLogin ? 'Welcome Back!' : 'Create Your Account'}
                  </h2>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleEmailSubmit} className="space-y-6 pt-4">
                    {!isLogin && (
                      <>
                        <Input
                          id="name"
                          label="Name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          placeholder="John Doe"
                        />
                        <div>
                          <label htmlFor="education" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Education Level</label>
                          <div className="relative">
                            <select
                              id="education"
                              value={currentEducation}
                              onChange={(e) => setCurrentEducation(e.target.value)}
                              required
                              className="block w-full px-4 py-2.5 border border-gray-300/50 dark:border-gray-700/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white/50 dark:bg-gray-800/50 text-gray-800 dark:text-white transition-all duration-200 appearance-none"
                            >
                              <option value="" disabled className="text-gray-500">Select your education level</option>
                              {educationLevels.map(level => (
                                <option key={level} value={level}>{level}</option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                               <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 8l4 4 4-4"/></svg>
                            </div>
                          </div>
                        </div>
                        {showEducationDetailsInput && (
                          <div className="animate-fade-in">
                            <Input
                                id="educationDetails"
                                label="Please specify (e.g., B.Tech CSE)"
                                type="text"
                                value={educationDetails}
                                onChange={(e) => setEducationDetails(e.target.value)}
                                required
                                placeholder="e.g., B.Tech CSE, BA History"
                            />
                          </div>
                        )}
                      </>
                    )}
                    <Input
                      id="email"
                      label="Email address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                    />
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="current-password"
                          required
                          placeholder="••••••••"
                          className="block w-full px-4 py-2.5 border border-gray-300/50 rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white/50 dark:bg-gray-800/50 dark:border-gray-700/50 dark:placeholder-gray-400 dark:text-white transition-all duration-200 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </div>
                    </div>

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <div>
                      <Button type="submit" isLoading={isSubmitting} className="w-full" size="lg">
                          {isLogin ? 'Sign In' : 'Create Account'}
                      </Button>
                    </div>

                    <p className="text-sm text-center text-gray-500 dark:text-gray-400">
                      {isLogin ? "Don't have an account?" : 'Already have an account?'}
                      <button
                          type="button"
                          onClick={() => {
                              setIsLogin(!isLogin);
                              setError(null);
                          }}
                          className="font-medium text-primary hover:underline ml-1"
                      >
                          {isLogin ? 'Sign up' : 'Sign in'}
                      </button>
                    </p>
                  </form>
                </CardContent>
              </Card>
            </div>
        </div>
      </div>
    </>
  );
};

export default AuthPage;
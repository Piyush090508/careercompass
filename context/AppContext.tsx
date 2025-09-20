import React, { createContext, useState, useContext, ReactNode, useEffect, useMemo } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import { User, AssessmentResults, SubscriptionPlan, AppContextType, UserActivity, ChatMessage, UserData, AcademicsData, AptitudeTestAnswer, CollegePreferences } from '../types';

const AppContext = createContext<AppContextType | undefined>(undefined);

// Fix: Export useAppContext to be used in other components.
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [personalAssessmentAnswers, setPersonalAssessmentAnswersState] = useState<Record<string, string> | null>(null);
  const [streamSelectionAnswers, setStreamSelectionAnswersState] = useState<Record<string, string> | null>(null);
  const [aptitudeTestScore, setAptitudeTestScoreState] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      await handleAuthStateChange(session);
      setIsLoading(false);
    };
    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        handleAuthStateChange(session);
    });
    
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);
  
  const handleAuthStateChange = async (session: Session | null) => {
    if (session?.user) {
        const supabaseUser = session.user;
        
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id, name, current_education, subscription_plan, assessment_results, history, counselor_chat_history, interview_chat_histories, academics_data')
            .eq('id', supabaseUser.id)
            .single();
        
        if (profileError && profileError.code !== 'PGRST116') { // PGRST116 means no rows found, which is fine for a new user
             console.error("Error fetching user profile:", profileError.message);
             setUser(null);
             setUserData(null);
             return;
        }

        let userProfile = profile;

        if (!userProfile) {
            console.log("New user detected. Creating profile...");
            const newProfileData = {
                id: supabaseUser.id,
                name: supabaseUser.user_metadata.name || supabaseUser.email || 'User',
                current_education: supabaseUser.user_metadata.current_education || '',
                subscription_plan: 'Free' as SubscriptionPlan,
                history: [],
                counselor_chat_history: [],
                interview_chat_histories: {}
            };
            const { data: createdProfile, error: insertError } = await supabase
                .from('profiles')
                .insert(newProfileData)
                .select()
                .single();
            if (insertError) {
                 console.error("Error creating user profile:", insertError.message);
                 setUser(null);
                 setUserData(null);
                 return;
            }
            userProfile = createdProfile;
        }

        // Fetch data from all sources in parallel
        const [
            personalAnswersRes,
            streamAnswersRes,
            aptitudeAnswersRes
        ] = await Promise.all([
            supabase.from('assessment_answers').select('question_key, answer').eq('user_id', supabaseUser.id),
            supabase.from('stream_selection_answers').select('question_key, answer').eq('user_id', supabaseUser.id),
            supabase.from('aptitude_test_answers').select('is_correct').eq('user_id', supabaseUser.id),
        ]);

        // Process personal assessment answers
        if (personalAnswersRes.data) {
            const answers = personalAnswersRes.data.reduce((acc, item) => {
                acc[item.question_key] = item.answer;
                return acc;
            }, {} as Record<string, string>);
            setPersonalAssessmentAnswersState(Object.keys(answers).length > 0 ? answers : null);
        }
        
        // Process stream selection answers
        if (streamAnswersRes.data) {
             const answers = streamAnswersRes.data.reduce((acc, item) => {
                acc[item.question_key] = item.answer;
                return acc;
            }, {} as Record<string, string>);
            setStreamSelectionAnswersState(Object.keys(answers).length > 0 ? answers : null);
        }

        // Process aptitude test answers
        if (aptitudeAnswersRes.data) {
            const score = aptitudeAnswersRes.data.filter(a => a.is_correct).length;
            setAptitudeTestScoreState(aptitudeAnswersRes.data.length > 0 ? score : null);
        } else {
            setAptitudeTestScoreState(null);
        }

        // Set user from profile
        setUser({
            uid: userProfile.id,
            name: userProfile.name || supabaseUser.email || 'User',
            email: supabaseUser.email || null,
            subscriptionPlan: userProfile.subscription_plan || 'Free'
        });

        // Reconstruct userData from individual profile columns
        const userDataFromProfile: UserData = {
            assessmentResults: userProfile.assessment_results || null,
            history: userProfile.history || [],
            counselorChatHistory: userProfile.counselor_chat_history || [],
            interviewChatHistories: userProfile.interview_chat_histories || {},
            academicsData: userProfile.academics_data || null,
            currentEducation: userProfile.current_education || '',
        };
        setUserData(userDataFromProfile);

    } else {
        // No session, user is logged out
        setUser(null);
        setUserData(null);
        setPersonalAssessmentAnswersState(null);
        setStreamSelectionAnswersState(null);
        setAptitudeTestScoreState(null);
    }
  };

  const updateProfileData = async (updates: Partial<UserData>) => {
      if (!user) return;
      
      const dbUpdates: { [key: string]: any } = {};
      if (updates.assessmentResults !== undefined) dbUpdates.assessment_results = updates.assessmentResults;
      if (updates.history !== undefined) dbUpdates.history = updates.history;
      if (updates.counselorChatHistory !== undefined) dbUpdates.counselor_chat_history = updates.counselorChatHistory;
      if (updates.interviewChatHistories !== undefined) dbUpdates.interview_chat_histories = updates.interviewChatHistories;
      if (updates.academicsData !== undefined) dbUpdates.academics_data = updates.academicsData;
      
      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', user.uid);
      
      if (error) {
        console.error('Error updating user data:', error.message);
      } else {
        setUserData(prev => ({ ...(prev as UserData), ...updates }));
      }
    };


  const logout = async () => {
    await supabase.auth.signOut();
  };

  const setResults = async (results: AssessmentResults) => {
    await updateProfileData({ assessmentResults: results });
  };
  
  const submitAptitudeTestAnswers = async (answers: AptitudeTestAnswer[]) => {
    if (!user) return;
    
    const { error: deleteError } = await supabase
        .from('aptitude_test_answers')
        .delete()
        .eq('user_id', user.uid);

    if (deleteError) {
        console.error("Error clearing previous aptitude answers:", deleteError.message);
    }

    const dataToInsert = answers.map(answer => ({
        user_id: user.uid,
        question_id: answer.questionId,
        selected_answer: answer.selectedAnswer,
        is_correct: answer.isCorrect
    }));

    const { error } = await supabase.from('aptitude_test_answers').insert(dataToInsert);

    if (error) {
        console.error('Error submitting aptitude answers:', error.message);
    } else {
        const newScore = answers.filter(a => a.isCorrect).length;
        setAptitudeTestScoreState(newScore);
    }
  };

  const setAcademics = async (data: AcademicsData) => {
    await updateProfileData({ academicsData: data });
  };

  const setPersonalAssessmentAnswers = async (answers: Record<string, string>) => {
    if (!user) return;
    const dataToUpsert = Object.entries(answers).map(([key, value]) => ({
        user_id: user.uid,
        question_key: key,
        answer: value
    }));
    const { error } = await supabase.from('assessment_answers').upsert(dataToUpsert, { onConflict: 'user_id, question_key' });
    if (error) {
        console.error('Error saving personal assessment answers:', error.message);
    } else {
        setPersonalAssessmentAnswersState(answers);
    }
  };
  
  const setCollegePreferences = async (preferences: CollegePreferences) => {
    const currentAcademics = userData?.academicsData || { tenth_marks: '', twelfth_marks: '', entrance_exams: [] };
    const updatedAcademicsData: AcademicsData = {
      ...currentAcademics,
      college_preferences: preferences
    };
    await updateProfileData({ academicsData: updatedAcademicsData });
  };

  const setStreamSelectionAnswers = async (answers: Record<string, string>) => {
    if (!user) return;
     const dataToUpsert = Object.entries(answers).map(([key, value]) => ({
        user_id: user.uid,
        question_key: key,
        answer: value
    }));
    const { error } = await supabase.from('stream_selection_answers').upsert(dataToUpsert, { onConflict: 'user_id, question_key' });
     if (error) {
        console.error('Error saving stream selection answers:', error.message);
    } else {
        setStreamSelectionAnswersState(answers);
    }
  };

  const setStreamRecommendation = async (recommendation: { stream: string; justification: string; strengths: string[]; challenges: string[]; } | null) => {
    const currentAcademics = userData?.academicsData || { tenth_marks: '', twelfth_marks: '', entrance_exams: [] };
    const updatedAcademicsData: AcademicsData = {
      ...currentAcademics,
      stream_recommendation: recommendation
    };
    await updateProfileData({ academicsData: updatedAcademicsData });
  };
  
  const setStreamAptitudeResult = async (result: { stream: string; score: number; total: number; } | null) => {
    const currentAcademics = userData?.academicsData || { tenth_marks: '', twelfth_marks: '', entrance_exams: [] };
    const updatedAcademicsData: AcademicsData = {
      ...currentAcademics,
      stream_aptitude_result: result
    };
    await updateProfileData({ academicsData: updatedAcademicsData });
  };

  const setSubscriptionPlan = async (plan: SubscriptionPlan) => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ subscription_plan: plan })
      .eq('id', user.uid);
    
    if (error) {
        console.error('Error updating subscription plan:', error.message);
    } else {
        setUser(prevUser => prevUser ? { ...prevUser, subscriptionPlan: plan } : null);
        await addHistoryEvent(`Upgraded plan to ${plan}`, 'subscription');
    }
  };

  const addHistoryEvent = async (description: string, icon: string) => {
    const newEvent: UserActivity = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      description,
      icon,
    };
    const newHistory = [newEvent, ...(userData?.history || [])];
    await updateProfileData({ history: newHistory });
  };

  const deleteHistoryEvents = async (eventIds: string[]) => {
    const newHistory = (userData?.history || []).filter(event => !eventIds.includes(event.id));
    await updateProfileData({ history: newHistory });
  };

  const updateUser = async (updatedProfile: { name?: string; currentEducation?: string }) => {
    if (!user) return;
    const { name, currentEducation } = updatedProfile;
    const updates: { name?: string; current_education?: string } = {};
    if (name) updates.name = name;
    if (currentEducation) updates.current_education = currentEducation;

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.uid);
    
    if (error) {
        console.error('Error updating user profile:', error.message);
    } else {
        if (name) setUser(prev => prev ? { ...prev, name } : null);
        if (currentEducation !== undefined) setUserData(prev => ({...(prev as UserData), currentEducation}));
        await addHistoryEvent('Updated profile information', 'settings');
    }
  };

  const updateCounselorChat = async (history: ChatMessage[]) => {
    await updateProfileData({ counselorChatHistory: history });
  };

  const updateInterviewChat = async (career: string, history: ChatMessage[]) => {
    const newInterviewHistories = {
        ...(userData?.interviewChatHistories || {}),
        [career]: history,
    };
    await updateProfileData({ interviewChatHistories: newInterviewHistories });
  };

  const clearCurrentUserData = async () => {
    if (!user) return;

    try {
        // Deleting data serially to ensure each step completes before the next.
        // This is a more robust approach than parallel deletion if there are complex dependencies.
        const { error: assessmentAnswersError } = await supabase.from('assessment_answers').delete().eq('user_id', user.uid);
        if (assessmentAnswersError) throw assessmentAnswersError;

        const { error: streamAnswersError } = await supabase.from('stream_selection_answers').delete().eq('user_id', user.uid);
        if (streamAnswersError) throw streamAnswersError;

        const { error: aptitudeAnswersError } = await supabase.from('aptitude_test_answers').delete().eq('user_id', user.uid);
        if (aptitudeAnswersError) throw aptitudeAnswersError;

        // After successfully deleting dependent data, update the main profile to a clean slate.
        // This is a comprehensive update to reset all user-specific data fields.
        const { error: updateProfileError } = await supabase
            .from('profiles')
            .update({
                assessment_results: null,
                history: [],
                counselor_chat_history: [],
                interview_chat_histories: {},
                academics_data: null,
                current_education: '', // Resetting education field
                subscription_plan: 'Free', // Resetting plan to Free
            })
            .eq('id', user.uid);

        if (updateProfileError) throw updateProfileError;
        
        // Only after all data is successfully cleared, log the user out.
        await logout();

    } catch (error) {
        console.error("Error resetting user account:", error);
        // Re-throw the error to be caught by the UI component, which will show an alert.
        throw error;
    }
  };
  
  const clearUserHistoryAndAssessments = async () => {
    if (!user) return;

    try {
        // Deleting data serially for maximum reliability.
        const { error: assessmentAnswersError } = await supabase.from('assessment_answers').delete().eq('user_id', user.uid);
        if (assessmentAnswersError) throw assessmentAnswersError;

        const { error: streamAnswersError } = await supabase.from('stream_selection_answers').delete().eq('user_id', user.uid);
        if (streamAnswersError) throw streamAnswersError;

        const { error: aptitudeAnswersError } = await supabase.from('aptitude_test_answers').delete().eq('user_id', user.uid);
        if (aptitudeAnswersError) throw aptitudeAnswersError;

        // After deleting dependent data, clear the main profile data columns.
        const { error: profileError } = await supabase
            .from('profiles')
            .update({
                assessment_results: null,
                history: [],
                counselor_chat_history: [],
                interview_chat_histories: {},
                academics_data: null,
            })
            .eq('id', user.uid);

        if (profileError) throw profileError;
        
        // Reset local state to match the cleared database
        setUserData(prev => ({
            ...(prev as UserData),
            assessmentResults: null,
            history: [],
            counselorChatHistory: [],
            interviewChatHistories: {},
            academicsData: null,
        }));
        setPersonalAssessmentAnswersState(null);
        setStreamSelectionAnswersState(null);
        setAptitudeTestScoreState(null);

    } catch (error) {
        console.error("Error clearing user history and assessments:", error);
        throw error;
    }
  };


  const isJuniorStudent = useMemo(() => {
    const education = userData?.currentEducation;
    if (!education) return false;
    // FIX: Simplified junior student check to be more reliable.
    const educationLevel = parseInt(education.match(/\d+/)?.[0] || '0');
    if (educationLevel > 0 && educationLevel <= 10) return true;

    const juniorKeywords = ['10th', 'pre-high', 'below 10th', 'class 10', 'grade 10'];
    const lowerCaseEducation = education.toLowerCase();
    return juniorKeywords.some(kw => lowerCaseEducation.includes(kw));
  }, [userData?.currentEducation]);

  const value: AppContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    isJuniorStudent,
    logout,
    setResults,
    submitAptitudeTestAnswers,
    setSubscriptionPlan,
    setAcademics,
    setPersonalAssessmentAnswers,
    setCollegePreferences,
    setStreamSelectionAnswers,
    setStreamRecommendation,
    setStreamAptitudeResult,
    addHistoryEvent,
    deleteHistoryEvents,
    updateUser,
    updateCounselorChat,
    updateInterviewChat,
    clearCurrentUserData,
    clearUserHistoryAndAssessments,

    // Flattened properties
    subscriptionPlan: user?.subscriptionPlan || 'Free',
    assessmentResults: userData?.assessmentResults || null,
    aptitudeTestScore,
    academicsData: userData?.academicsData || null,
    collegePreferences: userData?.academicsData?.college_preferences || null,
    currentEducation: userData?.currentEducation || null,
    history: userData?.history || [],
    counselorChatHistory: userData?.counselorChatHistory || [],
    interviewChatHistories: userData?.interviewChatHistories || {},
    personalAssessmentAnswers,
    streamSelectionAnswers,
    streamRecommendation: userData?.academicsData?.stream_recommendation || null,
    streamAptitudeResult: userData?.academicsData?.stream_aptitude_result || null,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

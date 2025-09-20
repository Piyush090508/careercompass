// Fix: Removed self-import of 'SubscriptionPlan' which caused a circular dependency and compilation error.
export type SubscriptionPlan = 'Free' | 'Pro' | 'Ultra';

export interface User {
  uid: string;
  name: string;
  email: string | null;
  subscriptionPlan: SubscriptionPlan;
}

export interface LearningResource {
    title: string;
    url: string;
    type: 'Course' | 'Article' | 'Video' | 'Book';
    description: string;
}

export interface CareerMatch {
  career: string;
  description: string;
  avg_salary: number;
  required_education: string;
  skills: string[];
  skill_alignment_score: number;
  strengths_match: string[];
  learning_resources: LearningResource[];
}

export interface PlacementRecord {
    average_package: string;
    highest_package: string;
    placement_rate: number;
    top_recruiters: string[];
    summary: string;
}

export interface UserFeedback {
    name: string;
    course: string;
    year: number;
    rating: number;
    comment: string;
}


export interface College {
    id?: string;
    name: string;
    location: string;
    country?: string;
    description: string;
    history?: string;
    relevant_programs: string[];
    website?: string;
    image_url?: string;
    ranking?: string;
    entrance_exams?: string[];
    placement_record?: PlacementRecord;
    user_feedback?: UserFeedback[];
    admission_process?: string;
    campus_life?: string;
    notable_alumni?: { name: string; achievement: string; }[];
    pros?: string[];
    cons?: string[];
    fees?: {
        tuition_per_semester: number;
        hostel_per_year: number;
    };
}

export interface CareerPathStep {
    step: number;
    title: string;
    description: string;
    duration: string;
    decision_point?: boolean;
    outcomes?: {
        choice: string;
        projected_salary_increase: number;
        new_skills: string[];
    }[];
}


export interface CareerPath {
    title: string;
    steps: CareerPathStep[];
}

export interface SoftSkill {
    skill: string;
    justification: string;
    score: number;
}

export interface Prediction {
  label: string;
  score: number;
}

export interface AssessmentResults {
  assessmentId: string;
  career_matches: CareerMatch[];
  suggested_colleges: College[];
  career_path_roadmap: CareerPath;
  summary: string;
  soft_skills_analysis: SoftSkill[];
  ml_predictions?: Prediction[];
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts: { text: string }[];
    feedback?: string;
}

export interface AptitudeQuestion {
    id: string;
    text: string;
    options: string[];
    correctAnswer: string;
}

export interface UserActivity {
  id: string;
  timestamp: string;
  description: string;
  icon?: string;
}

export interface EntranceExam {
  name: string;
  score: string;
}

export interface CollegePreferences {
    budget: string;
    locationPref: 'near' | 'anywhere' | 'international' | 'manual';
    userCoords: { latitude: number; longitude: number; } | null;
    locationName?: string | null;
    collegeType: 'all' | 'govt' | 'pvt';
}

export interface AcademicsData {
  tenth_marks: string;
  twelfth_marks: string;
  entrance_exams: EntranceExam[];
  stream_recommendation?: {
        stream: string;
        justification: string;
        strengths: string[];
        challenges: string[];
    } | null;
  stream_aptitude_result?: { stream: string; score: number; total: number; } | null;
  college_preferences?: CollegePreferences | null;
}

export interface AptitudeTestAnswer {
    questionId: string;
    selectedAnswer: string;
    isCorrect: boolean;
}


// This represents the structure of the user document in Firestore
export interface UserData {
    assessmentResults: AssessmentResults | null;
    history: UserActivity[];
    counselorChatHistory: ChatMessage[];
    interviewChatHistories: Record<string, ChatMessage[]>;
    academicsData: AcademicsData | null;
    currentEducation?: string;
}


export interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean; // For initial auth check
  isJuniorStudent: boolean;
  logout: () => Promise<void>;
  setResults: (results: AssessmentResults) => Promise<void>;
  submitAptitudeTestAnswers: (answers: AptitudeTestAnswer[]) => Promise<void>;
  setSubscriptionPlan: (plan: SubscriptionPlan) => Promise<void>;
  setAcademics: (data: AcademicsData) => Promise<void>;
  setPersonalAssessmentAnswers: (answers: Record<string, string>) => Promise<void>;
  setCollegePreferences: (preferences: CollegePreferences) => Promise<void>;
  setStreamSelectionAnswers: (answers: Record<string, string>) => Promise<void>;
  setStreamRecommendation: (recommendation: { stream: string; justification: string; strengths: string[]; challenges: string[]; } | null) => Promise<void>;
  setStreamAptitudeResult: (result: { stream: string; score: number; total: number; } | null) => Promise<void>;
  
  addHistoryEvent: (description: string, icon: string) => Promise<void>;
  deleteHistoryEvents: (eventIds: string[]) => Promise<void>;
  updateUser: (userData: { name?: string; currentEducation?: string }) => Promise<void>;
  updateCounselorChat: (history: ChatMessage[]) => Promise<void>;
  updateInterviewChat: (career: string, history: ChatMessage[]) => Promise<void>;
  clearCurrentUserData: () => Promise<void>;
  clearUserHistoryAndAssessments: () => Promise<void>;
  // Fix: Flattened properties from User and UserData for easier consumption in components.
  subscriptionPlan: SubscriptionPlan;
  assessmentResults: AssessmentResults | null;
  aptitudeTestScore: number | null;
  academicsData: AcademicsData | null;
  collegePreferences: CollegePreferences | null;
  currentEducation: string | null;
  history: UserActivity[];
  counselorChatHistory: ChatMessage[];
  interviewChatHistories: Record<string, ChatMessage[]>;
  personalAssessmentAnswers: Record<string, string> | null;
  streamSelectionAnswers: Record<string, string> | null;
  streamRecommendation: {
        stream: string;
        justification: string;
        strengths: string[];
        challenges: string[];
    } | null;
  streamAptitudeResult: { stream: string; score: number; total: number; } | null;
}

export interface JobPathStepResource {
    title: string;
    type: 'Course' | 'Book' | 'Article' | 'Video' | 'Certification';
    url: string;
}

export interface JobPathStep {
    step: number;
    title: string;
    duration: string;
    description: string;
    key_skills: string[];
    resources: JobPathStepResource[];
}

export interface JobRoadmap {
    jobTitle: string;
    summary: string;
    roadmap: JobPathStep[];
}

export interface LiveExam {
    name: string;
    date: string; // Should be in YYYY-MM-DD format
}
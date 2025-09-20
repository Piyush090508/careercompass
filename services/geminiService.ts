import { GoogleGenAI, Type } from "@google/genai";
import { 
    AssessmentResults, 
    ChatMessage, 
    AcademicsData, 
    CollegePreferences, 
    JobRoadmap,
    College,
    LiveExam,
    Prediction
} from '../types';

// Per guidelines, initialize the client.
// The API_KEY is expected to be in the environment variables.
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

interface GetExamsResponse {
    exams: LiveExam[];
    sources: { title: string; uri: string }[];
}


/**
 * An AI agent that fetches live, up-to-date information on upcoming competitive exams
 * using Google Search grounding. It tailors the search for junior or senior students.
 */
export const getUpcomingExams = async (isJunior: boolean): Promise<GetExamsResponse> => {
    const studentCategory = isJunior 
        ? "Indian students in class 10 and below (e.g., NTSE, Olympiads)" 
        : "Indian students in class 11, 12, or college (e.g., JEE, NEET, CUET, CAT)";

    const prompt = `
        Based on the latest information from Google Search, list the top 4 most relevant and upcoming competitive exams for ${studentCategory}.
        For each exam, provide only:
        - The full official name.
        - The primary exam date for the next upcoming session. Use the format YYYY-MM-DD. If it is a period, provide the start date.

        Format each exam like this, using "::" as a separator:
        Name:: [Full Name]
        Date:: [YYYY-MM-DD]
        ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const text = response.text;
        const examBlocks = text.split('---').filter(block => block.trim() !== '');
        
        const exams: LiveExam[] = examBlocks.map(block => {
            const lines = block.trim().split('\n');
            const exam: Partial<LiveExam> = {};
            lines.forEach(line => {
                const parts = line.split('::');
                if (parts.length === 2) {
                    const key = parts[0].trim().toLowerCase() as keyof LiveExam;
                    const value = parts[1].trim();
                    if (key === 'name' || key === 'date') {
                        exam[key] = value;
                    }
                }
            });
            return exam as LiveExam;
        }).filter(e => e.name && e.date); // Filter out any malformed entries

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .map(chunk => ({
                title: chunk.web?.title || '',
                uri: chunk.web?.uri || ''
            }))
            .filter(source => source.uri); // Ensure we only have sources with a URI
        
        return { exams, sources };

    } catch (error) {
        console.error("Error in getUpcomingExams agent:", error);
        throw new Error("The AI agent failed to retrieve live exam data.");
    }
};


/**
 * Gets a city name from geographic coordinates using the Gemini API.
 */
export const getCityFromCoords = async ({ latitude, longitude }: { latitude: number; longitude: number; }): Promise<string> => {
    const prompt = `Based on the following coordinates, what is the closest major city? 
    Latitude: ${latitude}, Longitude: ${longitude}. 
    Return only the city name and country, like "Mumbai, India".`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error getting city from coordinates:", error);
        throw new Error("Could not determine city from coordinates via AI.");
    }
};

/**
 * An AI agent specialized in finding college suggestions based on a user's profile and preferences.
 */
export const findColleges = async (
    personalAssessmentAnswers: Record<string, string>,
    academicsData: AcademicsData,
    collegePreferences: CollegePreferences,
    topCareer: string | undefined
): Promise<College[]> => {
    const systemInstruction = `You are an expert AI career counselor for Indian students. Your specific task is to generate a list of suitable college suggestions based on the user's profile and explicit preferences. 
    
    You must generate a response in valid JSON format that adheres strictly to the provided schema.

    Critically, you must strictly adhere to the user's preferences:
    - Budget: Suggest colleges that fall within the user's approximate annual budget.
    - Location: If they specify 'near me' with coordinates, find colleges in that geographic area. If they specify a manual location, use that. If 'anywhere in India', suggest colleges from across India. If 'international', suggest colleges outside India.
    - College Type: If they choose 'govt', only suggest government-run institutions (like IITs, NITs, Central/State universities). If they choose 'pvt', only suggest private institutions. If 'all', provide a mix.
    - Career Goal: The user's top career match is "${topCareer || 'not specified'}". Suggest colleges known for programs relevant to this career.`;

    const responseSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                location: { type: Type.STRING },
                country: { type: Type.STRING },
                description: { type: Type.STRING },
                relevant_programs: { type: Type.ARRAY, items: { type: Type.STRING } },
                website: { type: Type.STRING },
                ranking: { type: Type.STRING },
                entrance_exams: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['name', 'location', 'country', 'description', 'relevant_programs']
        }
    };

    const prompt = `
        Please analyze the following student profile and preferences to generate a list of 5 to 7 suitable colleges.

        **Student Profile:**
        - Academics: ${JSON.stringify(academicsData, null, 2)}
        - Personal Assessment Summary: ${JSON.stringify(personalAssessmentAnswers, null, 2)}
        - Top Career Goal: ${topCareer || 'Not specified'}

        **College Preferences:**
        - Annual Budget: ${collegePreferences.budget} INR
        - Location Preference: ${collegePreferences.locationPref}
        - Specific Location Info: ${collegePreferences.locationName || JSON.stringify(collegePreferences.userCoords)}
        - College Type: ${collegePreferences.collegeType}

        Generate the college list now.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });
        
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse;
    } catch (error) {
        console.error("Error in findColleges agent:", error);
        throw new Error("The AI College Finder agent failed to generate suggestions.");
    }
};


/**
 * An AI agent specialized in recommending a senior secondary school stream 
 * (Science, Commerce, Arts) for junior students (class 10 and below).
 */
export const recommendStreamForJuniors = async (
    personalAssessmentAnswers: Record<string, string>,
    academicsData: AcademicsData
): Promise<{ stream: string; justification: string; strengths: string[]; challenges: string[]; }> => {
    const prompt = `
        Based on the following student data, recommend a senior secondary school stream (Science, Commerce, or Arts).

        **Student's Academic Data:**
        - 10th Grade Marks: ${academicsData.tenth_marks}

        **Personal Assessment Answers:**
        ${JSON.stringify(personalAssessmentAnswers, null, 2)}

        Provide a detailed justification for your recommendation, highlighting the student's strengths that align with the stream and potential challenges they might face.
    `;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            stream: { type: Type.STRING, description: 'The recommended stream (e.g., "Science", "Commerce", "Arts").' },
            justification: { type: Type.STRING, description: 'A detailed explanation for the recommendation.' },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of student strengths that align with this stream.' },
            challenges: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of potential challenges or areas for development.' },
        },
        required: ['stream', 'justification', 'strengths', 'challenges']
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });

        const jsonResponse = JSON.parse(response.text);
        return jsonResponse;
    } catch (error) {
        console.error("Error getting stream recommendation:", error);
        throw new Error("Failed to generate stream recommendation from AI.");
    }
};


/**
 * An AI agent that functions as a comprehensive career predictor. 
 * It analyzes a student's full profile to generate a detailed report, 
 * including career matches with salary predictions in LPA (INR), skill analysis, and more.
 */
export const generateComprehensiveCareerReport = async (
    personalAssessmentAnswers: Record<string, string>,
    aptitudeTestScore: number | null,
    academicsData: AcademicsData,
    currentEducation: string | null,
    streamSelectionAnswers: Record<string, string> | null,
    collegePreferences: CollegePreferences | null,
    mlPredictions: Prediction[] | null
): Promise<AssessmentResults> => {
    const systemInstruction = `You are an expert career counselor for Indian students. Your goal is to provide a comprehensive, insightful, and encouraging career report based on the user's profile. You must generate a response in valid JSON format that adheres strictly to the provided schema. Ensure that all fields are populated with realistic and helpful information. For salary figures, provide them as numbers representing the average annual salary in INR. 

When suggesting colleges, strictly adhere to the user's preferences. This includes their budget, their location preference (e.g., a manually entered city, near their detected location, anywhere in India, or international), and critically, their preferred college type ('govt', 'pvt', or 'all'). If they choose 'govt', only suggest government-run institutions. If they choose 'pvt', only suggest private institutions. If they choose 'all', provide a healthy mix.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING },
            soft_skills_analysis: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        skill: { type: Type.STRING },
                        justification: { type: Type.STRING },
                        score: { type: Type.NUMBER, description: "A score out of 100" }
                    },
                    required: ['skill', 'justification', 'score']
                }
            },
            career_matches: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        career: { type: Type.STRING },
                        description: { type: Type.STRING },
                        avg_salary: { type: Type.NUMBER, description: "Average annual salary in INR" },
                        required_education: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                        skill_alignment_score: { type: Type.NUMBER, description: "A percentage score (0-100) indicating the match" },
                        strengths_match: { type: Type.ARRAY, items: { type: Type.STRING } },
                        learning_resources: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    url: { type: Type.STRING },
                                    type: { type: Type.STRING, enum: ['Course', 'Article', 'Video', 'Book'] },
                                    description: { type: Type.STRING }
                                },
                                required: ['title', 'url', 'type', 'description']
                            }
                        }
                    },
                    required: ['career', 'description', 'avg_salary', 'required_education', 'skills', 'skill_alignment_score', 'strengths_match', 'learning_resources']
                }
            },
            suggested_colleges: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        location: { type: Type.STRING },
                        country: { type: Type.STRING },
                        description: { type: Type.STRING },
                        relevant_programs: { type: Type.ARRAY, items: { type: Type.STRING } },
                        website: { type: Type.STRING },
                        ranking: { type: Type.STRING },
                        entrance_exams: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ['name', 'location', 'country', 'description', 'relevant_programs']
                }
            },
            career_path_roadmap: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "Title for the top career match, e.g., 'Roadmap to Becoming a Data Scientist'" },
                    steps: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                step: { type: Type.NUMBER },
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                duration: { type: Type.STRING }
                            },
                            required: ['step', 'title', 'description', 'duration']
                        }
                    }
                },
                required: ['title', 'steps']
            }
        },
        required: ['summary', 'soft_skills_analysis', 'career_matches', 'suggested_colleges', 'career_path_roadmap']
    };

    const mlCareersString = mlPredictions
        ?.map(p => `${p.label} (Confidence: ${(p.score * 100).toFixed(1)}%)`)
        .join(", ") || 'Not available';

    const prompt = `
        Please analyze the following student profile and generate a comprehensive career assessment report.

        **User Profile:**
        - Current Education: ${currentEducation || 'Not specified'}
        - Academics: ${JSON.stringify(academicsData, null, 2)}
        - College Preferences: ${JSON.stringify(collegePreferences, null, 2)}
        - Aptitude Test Score: ${aptitudeTestScore !== null ? `${aptitudeTestScore} out of 5` : 'Not taken'}
        - Preliminary predictions from a separate ML model: ${mlCareersString}
        
        **Personal Assessment Answers:**
        ${JSON.stringify(personalAssessmentAnswers, null, 2)}

        ${streamSelectionAnswers ? `**Stream Selection Answers:**\n${JSON.stringify(streamSelectionAnswers, null, 2)}` : ''}

        Generate the report now.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });

        const jsonResponse = JSON.parse(response.text);
        jsonResponse.assessmentId = `asmt-${Date.now()}`;
        return jsonResponse;
    } catch (error) {
        console.error("Error analyzing assessment:", error);
        throw new Error("Failed to generate assessment report from AI.");
    }
};

/**
 * An AI agent that powers conversational AI counseling for both text and voice interfaces.
 * It uses the user's profile to provide personalized, empathetic, and context-aware responses.
 */
export const getConversationalCounselorResponse = async (
    history: ChatMessage[],
    assessmentResults: AssessmentResults,
    academicsData: AcademicsData | null,
    aptitudeTestScore: number | null,
    currentEducation: string | null
): Promise<string> => {
    const systemInstruction = `You are Compass AI, a friendly, knowledgeable, and empathetic AI career counselor. Your responses should be conversational, encouraging, and directly related to the user's query and their profile. You have access to the user's full assessment report. Use this information to personalize your answers. Keep your responses concise and easy to understand.`;

    const userProfileContext = `
        **Here is the user's profile for your reference (do not mention it unless asked):**
        - Current Education: ${currentEducation || 'Not specified'}
        - Assessment Summary: ${assessmentResults.summary}
        - Top Career Match: ${assessmentResults.career_matches[0]?.career}
        - Academics: ${JSON.stringify(academicsData, null, 2)}
        - Aptitude Test Score: ${aptitudeTestScore !== null ? `${aptitudeTestScore} out of 5` : 'Not taken'}
    `;

    const modelContents = [
        { role: 'user' as const, parts: [{ text: `Here is my profile information:\n${userProfileContext}` }] },
        { role: 'model' as const, parts: [{ text: 'Thank you. I have reviewed your profile and am ready to help.' }] },
        ...history,
    ];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: modelContents,
            config: { systemInstruction },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error in sendChatMessage:", error);
        throw new Error("Failed to get response from AI counselor.");
    }
};

/**
 * Conducts a mock interview turn.
 */
export const sendInterviewResponse = async (
    history: ChatMessage[],
    careerName: string
): Promise<{ feedback: string; question:string; }> => {
    const systemInstruction = `You are an expert AI interviewer for the role of a "${careerName}".
- If this is the start of the conversation (user says "Let's begin."), start with a friendly greeting and ask the first relevant interview question. Do not provide feedback.
- For all subsequent user responses, you must first provide brief, constructive feedback on their previous answer. Then, ask the next logical interview question.
- Your goal is to conduct a realistic mock interview, covering a range of topics from behavioral to technical, relevant to the specified career.
- Always respond in the specified JSON format.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            feedback: { type: Type.STRING, description: "Constructive feedback on the user's previous answer. Should be an empty string for the very first question." },
            question: { type: Type.STRING, description: "The next interview question." }
        },
        required: ['feedback', 'question']
    };
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: history,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });

        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error in sendInterviewResponse:", error);
        throw new Error("Failed to get interview response from AI.");
    }
};

/**
 * Handles a turn in the career simulation.
 */
export const sendSimulationMessage = async (
    history: ChatMessage[],
    careerName: string
): Promise<string> => {
    const systemInstruction = `You are an interactive career simulation guide. You are simulating a "day in the life" of a ${careerName}.
- Start by setting a scenario for the user.
- Present them with a challenge or decision to make.
- Based on their response, describe the outcome and present the next scenario.
- Be creative, engaging, and realistic. Keep the scenarios and your responses relatively short and conversational.
- The user's message is their action or choice in the simulation.
`;

    let modelContents = [...history];

    if (modelContents.length === 0) {
        modelContents.push({ role: 'user', parts: [{ text: `Start the simulation for a day in the life of a ${careerName}.` }] });
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: modelContents,
            config: { systemInstruction },
        });

        return response.text.trim();
    } catch (error) {
        console.error("Error in sendSimulationMessage:", error);
        throw new Error("Failed to get simulation response from AI.");
    }
};

/**
 * Generates a detailed job path roadmap.
 */
export const generateJobPath = async (
    jobTitle: string,
    currentEducation: string | null,
    explicitPrompt: string
): Promise<JobRoadmap> => {
    const systemInstruction = `You are an expert career planning AI. Your task is to generate a detailed, step-by-step job roadmap for a user who wants to become a "${jobTitle}".
The user's current education level is "${currentEducation || 'not specified'}".
Take into account the user's explicit prompt: "${explicitPrompt || 'No specific personalization requested.'}"
The roadmap should be realistic, actionable, and include specific skills to learn and resources to use. The resources should be real and accessible online.
Generate the response in the specified JSON format.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            jobTitle: { type: Type.STRING },
            summary: { type: Type.STRING, description: "A brief summary of the career path." },
            roadmap: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        step: { type: Type.NUMBER },
                        title: { type: Type.STRING },
                        duration: { type: Type.STRING, description: "Estimated time to complete this step, e.g., '3-6 months'." },
                        description: { type: Type.STRING },
                        key_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                        resources: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    type: { type: Type.STRING, enum: ['Course', 'Book', 'Article', 'Video', 'Certification'] },
                                    url: { type: Type.STRING }
                                },
                                required: ['title', 'type', 'url']
                            }
                        }
                    },
                    required: ['step', 'title', 'duration', 'description', 'key_skills', 'resources']
                }
            }
        },
        required: ['jobTitle', 'summary', 'roadmap']
    };

    const prompt = `Generate the job path now for a "${jobTitle}".`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error in generateJobPath:", error);
        throw new Error("Failed to generate job path from AI.");
    }
};

/**
 * An AI agent that finds the fee structure for a specific college.
 */
export const getCollegeFees = async (
    collegeName: string,
    collegeLocation: string
): Promise<{ tuition_per_semester: number; hostel_per_year: number; }> => {
    const systemInstruction = `You are an expert AI education financial advisor. Your task is to find the most recent and accurate fee structure for a given college for an undergraduate B.Tech/B.E. program. You must return the response in a valid JSON format that adheres to the provided schema. The fees should be in Indian Rupees (INR). If you cannot find precise data, provide a close approximation based on reliable sources. The output must only contain the JSON object.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            tuition_per_semester: { 
                type: Type.NUMBER,
                description: "The approximate tuition fee per semester in INR. Do not include commas or currency symbols."
            },
            hostel_per_year: {
                type: Type.NUMBER,
                description: "The approximate fee for hostel and mess charges per year in INR. Do not include commas or currency symbols."
            }
        },
        required: ['tuition_per_semester', 'hostel_per_year']
    };

    const prompt = `
        Please find the fee structure for the following college:
        - College Name: ${collegeName}
        - Location: ${collegeLocation}

        Provide the approximate tuition fee per semester and the combined hostel & mess fees per year for a standard 4-year undergraduate B.Tech/B.E. program. Return only the JSON object.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });
        
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse;
    } catch (error) {
        console.error("Error in getCollegeFees agent:", error);
        throw new Error("The AI agent failed to retrieve the college fee structure.");
    }
};

/**
 * An AI agent that assesses the accuracy of user-provided college fees.
 */
export const assessCustomFees = async (
    collegeName: string,
    collegeLocation: string,
    customFees: { tuition_per_semester: number; hostel_per_year: number; }
): Promise<{ analysis: string; verified_fees: { tuition_per_semester: number; hostel_per_year: number; } }> => {
    const systemInstruction = `You are an expert AI education financial advisor. Your task is to analyze a user's estimated fee structure for a given college. Compare their estimate with the most recent, accurate data you can find. Provide a brief analysis of their estimate (is it too high, too low, or accurate?) and then provide the verified, more accurate fee structure. The fees should be in Indian Rupees (INR). You must return the response in a valid JSON format that adheres to the provided schema. The output must only contain the JSON object.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            analysis: {
                type: Type.STRING,
                description: "A brief, one or two-sentence analysis of the user's fee estimate (e.g., 'Your tuition estimate is slightly high, but the hostel fee is accurate.')."
            },
            verified_fees: {
                type: Type.OBJECT,
                properties: {
                    tuition_per_semester: {
                        type: Type.NUMBER,
                        description: "The verified tuition fee per semester in INR."
                    },
                    hostel_per_year: {
                        type: Type.NUMBER,
                        description: "The verified hostel and mess fee per year in INR."
                    }
                },
                required: ['tuition_per_semester', 'hostel_per_year']
            }
        },
        required: ['analysis', 'verified_fees']
    };

    const prompt = `
        A user has provided their estimated fees for ${collegeName}, located in ${collegeLocation}.
        User's estimate:
        - Tuition per semester: INR ${customFees.tuition_per_semester}
        - Hostel per year: INR ${customFees.hostel_per_year}

        Please analyze this estimate and provide the verified data. Return only the JSON object.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });
        
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse;
    } catch (error) {
        console.error("Error in assessCustomFees agent:", error);
        throw new Error("The AI agent failed to assess the custom fee structure.");
    }
};
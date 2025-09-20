import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { findColleges, getCityFromCoords } from '../services/geminiService';
import Card, { CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { AssessmentResults, CollegePreferences } from '../types';
import Input from '../components/ui/Input';

const CollegeFinderPage: React.FC = () => {
    const navigate = useNavigate();
    const {
        setCollegePreferences,
        setResults,
        addHistoryEvent,
        personalAssessmentAnswers,
        academicsData,
        assessmentResults,
    } = useAppContext();

    const [budget, setBudget] = useState('');
    const [locationPref, setLocationPref] = useState<'near' | 'anywhere' | 'international' | 'manual'>('anywhere');
    const [collegeType, setCollegeType] = useState<'all' | 'govt' | 'pvt'>('all');
    const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number; } | null>(null);
    const [locationName, setLocationName] = useState<string | null>(null);
    const [isDetectingLocation, setIsDetectingLocation] = useState(false);
    const [isFetchingCity, setIsFetchingCity] = useState(false);
    const [locationError, setLocationError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDetectLocation = () => {
        setIsDetectingLocation(true);
        setLocationError('');
        setLocationName(null);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    setUserCoords({ latitude, longitude });
                    setIsDetectingLocation(false);

                    setIsFetchingCity(true);
                    try {
                        const city = await getCityFromCoords({ latitude, longitude });
                        setLocationName(city);
                    } catch (e) {
                        console.error("Failed to get city from coords", e);
                        setLocationError("Could not determine city name from coordinates.");
                    } finally {
                        setIsFetchingCity(false);
                    }
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    let message = 'Could not detect location. Please enable location services in your browser and try again.';
                    if (error.code === error.PERMISSION_DENIED) {
                        message = 'Location permission denied. Please enable it in your browser settings to use this feature.';
                    }
                    setLocationError(message);
                    setIsDetectingLocation(false);
                },
                { timeout: 10000 } // Add a timeout
            );
        } else {
            setLocationError('Geolocation is not supported by your browser.');
            setIsDetectingLocation(false);
        }
    };

    useEffect(() => {
        if (locationPref === 'near' && !userCoords) {
            handleDetectLocation();
        }
    }, [locationPref, userCoords]);

    const handleSubmit = async () => {
        if (!budget || (locationPref === 'near' && !userCoords) || (locationPref === 'manual' && !locationName?.trim())) {
            setError('Please provide all preferences. If you selected "Manual", please enter a location.');
            return;
        }

        if (!personalAssessmentAnswers || !academicsData) {
            setError('Missing assessment data. Please go back and complete your profile.');
            return;
        }

        setIsLoading(true);
        setError(null);
        
        const collegePrefs: CollegePreferences = { 
            budget, 
            locationPref, 
            userCoords, 
            locationName, 
            collegeType 
        };

        try {
            await setCollegePreferences(collegePrefs);
            
            const suggestedColleges = await findColleges(
                personalAssessmentAnswers, 
                academicsData, 
                collegePrefs,
                assessmentResults?.career_matches?.[0]?.career
            );
            
            const newResults: AssessmentResults = {
                assessmentId: assessmentResults?.assessmentId || `asmt-${Date.now()}`,
                career_matches: assessmentResults?.career_matches || [],
                suggested_colleges: suggestedColleges,
                career_path_roadmap: assessmentResults?.career_path_roadmap || { title: '', steps: [] },
                summary: assessmentResults?.summary || 'College suggestions have been generated based on your latest preferences.',
                soft_skills_analysis: assessmentResults?.soft_skills_analysis || [],
            };
            
            await setResults(newResults);
            await addHistoryEvent('Generated colleges with AI College Finder', 'assessment');
            navigate('/results', { state: { openTab: 'College Suggestions' } });

        } catch (err) {
            console.error("Analysis failed:", err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleLocationPrefChange = (pref: 'near' | 'anywhere' | 'international' | 'manual') => {
        setLocationPref(pref);
        // Clear location data if switching away from a location-specific option
        if (pref !== 'near' && pref !== 'manual') {
            setUserCoords(null);
            setLocationName(null);
            setLocationError('');
        }
    };

    return (
        <>
            {isLoading && <LoadingSpinner message="Finding the best colleges for you..." />}
            <div className="flex justify-center">
                <Card className="w-full max-w-3xl animate-fade-in-up">
                    <CardHeader>
                        <h1 className="text-3xl font-bold">AI College Finder</h1>
                        <p className="text-gray-400 mt-1">Just a few more details to personalize your college recommendations.</p>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div>
                            <Input
                                id="budget"
                                type="number"
                                label="What is your approximate annual budget (in INR)?"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                                placeholder="e.g., 400000"
                                required
                                className="!py-3 text-base"
                            />
                        </div>

                         <div>
                            <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">What type of college are you looking for?</h2>
                            <div className="grid grid-cols-3 gap-3">
                                <button onClick={() => setCollegeType('all')} className={`p-3 border rounded-lg transition-colors text-center ${collegeType === 'all' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>All</button>
                                <button onClick={() => setCollegeType('govt')} className={`p-3 border rounded-lg transition-colors text-center ${collegeType === 'govt' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>Government</button>
                                <button onClick={() => setCollegeType('pvt')} className={`p-3 border rounded-lg transition-colors text-center ${collegeType === 'pvt' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>Private</button>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Where do you want to study?</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <button onClick={() => handleLocationPrefChange('near')} className={`p-3 border rounded-lg transition-colors text-center ${locationPref === 'near' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>Near Me</button>
                                <button onClick={() => handleLocationPrefChange('anywhere')} className={`p-3 border rounded-lg transition-colors text-center ${locationPref === 'anywhere' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>Anywhere in India</button>
                                <button onClick={() => handleLocationPrefChange('international')} className={`p-3 border rounded-lg transition-colors text-center ${locationPref === 'international' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>International</button>
                                <button onClick={() => handleLocationPrefChange('manual')} className={`p-3 border rounded-lg transition-colors text-center ${locationPref === 'manual' ? 'bg-primary/20 border-primary ring-2 ring-primary' : 'bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-glow'}`}>Manual Input</button>
                            </div>
                        </div>

                        {locationPref === 'near' && (
                            <div className="p-4 bg-gray-100 dark:bg-gray-800/50 rounded-lg text-center animate-fade-in">
                                <h3 className="font-semibold text-gray-900 dark:text-white">We need your location to find nearby colleges.</h3>
                                {locationName ? (
                                    <p className="mt-2 text-green-500">✅ Location Detected: {locationName}</p>
                                ) : isFetchingCity ? (
                                    <p className="mt-2 text-blue-500">Determining city name...</p>
                                ) : userCoords ? (
                                    <p className="mt-2 text-blue-500">Coordinates found, fetching city...</p>
                                ) : isDetectingLocation ? (
                                    <p className="mt-2 text-blue-500">Detecting your location...</p>
                                ) : (
                                    <Button onClick={handleDetectLocation} variant="secondary" size="sm" className="mt-3">
                                        Detect My Location
                                    </Button>
                                )}
                                {locationError && <p className="mt-2 text-sm text-red-500">{locationError}</p>}
                            </div>
                        )}
                        
                        {locationPref === 'manual' && (
                            <div className="animate-fade-in">
                                <Input
                                    id="manual-location"
                                    type="text"
                                    label="Enter a city or state"
                                    value={locationName || ''}
                                    onChange={(e) => setLocationName(e.target.value)}
                                    placeholder="e.g., Mumbai, Maharashtra"
                                    required
                                />
                            </div>
                        )}

                        {error && <p className="text-red-500 text-center">{error}</p>}
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <Button onClick={handleSubmit} size="lg" variant="cta" disabled={isLoading}>
                            Generate Recommendations
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </>
    );
};

export default CollegeFinderPage;
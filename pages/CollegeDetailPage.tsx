

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { colleges } from '../data/colleges';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { getCollegeFees } from '../services/geminiService';

const StarIcon = ({ filled }: { filled: boolean }) => (
    <svg className={`w-5 h-5 ${filled ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex">
        {[...Array(5)].map((_, i) => <StarIcon key={i} filled={i < rating} />)}
    </div>
);

const FeeCalculator: React.FC<{ fees: { tuition_per_semester: number; hostel_per_year: number; } }> = ({ fees }) => {
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);

    const totalTuition4Years = fees.tuition_per_semester * 8;
    const totalHostel4Years = fees.hostel_per_year * 4;
    const total4YearsWithHostel = totalTuition4Years + totalHostel4Years;

    return (
        <Card>
            <CardHeader><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fee Calculator (4-Year Estimate)</h2></CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800/50">
                    <span className="font-medium text-gray-700 dark:text-gray-300">Tuition Fee (per semester)</span>
                    <span className="font-bold text-lg text-gray-900 dark:text-white">{formatCurrency(fees.tuition_per_semester)}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800/50">
                    <span className="font-medium text-gray-700 dark:text-gray-300">Hostel & Mess (per year)</span>
                    <span className="font-bold text-lg text-gray-900 dark:text-white">{formatCurrency(fees.hostel_per_year)}</span>
                </div>
                <div className="mt-4 pt-4 border-t border-glow-border space-y-2">
                    <div className="flex justify-between items-baseline">
                        <span className="text-gray-500 dark:text-gray-400">Total 4-Year Tuition:</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(totalTuition4Years)}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                        <span className="text-gray-500 dark:text-gray-400">Total 4-Year Hostel:</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(totalHostel4Years)}</span>
                    </div>
                    <div className="flex justify-between items-baseline text-xl mt-2 pt-2 border-t-2 border-primary/50">
                        <span className="font-bold text-gray-900 dark:text-white">Grand Total (with Hostel):</span>
                        <span className="font-extrabold text-primary">{formatCurrency(total4YearsWithHostel)}</span>
                    </div>
                </div>
                 <p className="text-xs text-center text-gray-500 dark:text-gray-500 mt-2">Note: All fees are approximate and subject to change. Please consult the official college website for exact figures.</p>
            </CardContent>
        </Card>
    );
};


const CollegeDetailPage: React.FC = () => {
    const { collegeId } = useParams<{ collegeId: string }>();
    const navigate = useNavigate();
    const college = colleges.find(c => c.id === collegeId);

    const [aiFetchedFees, setAiFetchedFees] = useState<{ tuition_per_semester: number; hostel_per_year: number; } | null>(null);
    const [isFetchingFees, setIsFetchingFees] = useState(false);
    const [fetchError, setFetchError] = useState<string | null>(null);

    const handleFetchFees = async () => {
        if (!college) return;
        setIsFetchingFees(true);
        setFetchError(null);
        try {
            const fees = await getCollegeFees(college.name, college.location);
            setAiFetchedFees(fees);
        } catch (error) {
            setFetchError("Sorry, the AI agent could not retrieve the fee structure. This might be due to a temporary issue or lack of publicly available data.");
            console.error(error);
        } finally {
            setIsFetchingFees(false);
        }
    };


    if (!college) {
        return (
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">College Not Found</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">The college you are looking for does not exist in our directory.</p>
                <Button onClick={() => navigate('/college-explorer')} className="mt-6">Back to Explorer</Button>
            </div>
        );
    }

    return (
        <div className="animate-fade-in-up">
            <div className="mb-6">
                <Button variant="secondary" onClick={() => navigate('/college-explorer')}>
                    &larr; Back to College Explorer
                </Button>
            </div>

            {/* Hero Section */}
            <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden mb-8 shadow-2xl">
                <img src={college.image_url} alt={`Campus of ${college.name}`} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                <div className="absolute bottom-0 left-0 p-6 md:p-8">
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white">{college.name}</h1>
                    <p className="mt-1 text-lg text-gray-300">{college.location}, {college.country}</p>
                    {college.ranking && (
                         <span className="mt-2 inline-block bg-yellow-500/20 text-yellow-300 text-sm font-semibold px-3 py-1 rounded-full">{college.ranking}</span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">About {college.name}</h2>
                        </CardHeader>
                        <CardContent className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none">
                            <p>{college.description}</p>
                        </CardContent>
                    </Card>
                     {college.history && (<Card>
                        <CardHeader>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">History</h2>
                        </CardHeader>
                        <CardContent className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none">
                            <p>{college.history}</p>
                        </CardContent>
                    </Card>)}

                    {/* Pros and Cons */}
                    {college.pros && college.cons && (college.pros.length > 0 || college.cons.length > 0) && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pros & Cons</h2>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                                <div>
                                    <h3 className="font-semibold text-lg text-green-600 dark:text-green-400 mb-2">Pros</h3>
                                    <ul className="space-y-2 list-disc list-inside">
                                        {college.pros.map((pro, index) => (
                                            <li key={index} className="text-gray-700 dark:text-gray-300">{pro}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-red-600 dark:text-red-400 mb-2">Cons</h3>
                                    <ul className="space-y-2 list-disc list-inside">
                                        {college.cons.map((con, index) => (
                                            <li key={index} className="text-gray-700 dark:text-gray-300">{con}</li>
                                        ))}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                     {/* Admission Process */}
                    {college.admission_process && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Admission Process</h2>
                            </CardHeader>
                            <CardContent className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none">
                                <p>{college.admission_process}</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Campus Life */}
                    {college.campus_life && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Campus Life & Culture</h2>
                            </CardHeader>
                            <CardContent className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none">
                                <p>{college.campus_life}</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Notable Alumni */}
                    {college.notable_alumni && college.notable_alumni.length > 0 && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Notable Alumni</h2>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-3">
                                    {college.notable_alumni.map((alumni, index) => (
                                        <li key={index} className="flex items-center">
                                            <span className="h-2 w-2 rounded-full bg-yellow-400 mr-3 flex-shrink-0"></span>
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white">{alumni.name}</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">{alumni.achievement}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    {/* Placement Record */}
                    {college.placement_record && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Placement Highlights</h2>
                                <p className="text-gray-500 dark:text-gray-400">Based on recent placement seasons.</p>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                                    <div>
                                        <p className="text-3xl font-bold text-accent">{college.placement_record.average_package}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Average Package</p>
                                    </div>
                                    <div>
                                        <p className="text-3xl font-bold text-primary">{college.placement_record.highest_package}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Highest Package</p>
                                    </div>
                                    <div>
                                        <p className="text-3xl font-bold text-yellow-400">{college.placement_record.placement_rate}%</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Placement Rate</p>
                                    </div>
                                </div>
                                <div className="mt-6 pt-6 border-t border-glow-border">
                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">5-Year Summary</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{college.placement_record.summary}</p>
                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Top Recruiters</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {college.placement_record.top_recruiters.map(recruiter => (
                                            <span key={recruiter} className="bg-gray-200/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 text-xs font-medium px-2.5 py-1 rounded-full">{recruiter}</span>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* User Feedback */}
                    {college.user_feedback && college.user_feedback.length > 0 && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Student & Alumni Feedback</h2>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {college.user_feedback.map((feedback, index) => (
                                    <div key={index} className="border-b border-glow-border pb-6 last:border-b-0 last:pb-0">
                                        <div className="flex items-center justify-between mb-2">
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white">{feedback.name}</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">{feedback.course}, Class of {feedback.year}</p>
                                            </div>
                                            <StarRating rating={feedback.rating} />
                                        </div>
                                        <p className="text-gray-700 dark:text-gray-300 italic">"{feedback.comment}"</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <Card>
                        <CardHeader><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Key Information</h2></CardHeader>
                        <CardContent>
                            <a href={college.website} target="_blank" rel="noopener noreferrer">
                                <Button className="w-full">
                                    Visit Website
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                </Button>
                            </a>
                        </CardContent>
                    </Card>
                    
                    {college.fees ? (
                        <FeeCalculator fees={college.fees} />
                    ) : aiFetchedFees ? (
                        <FeeCalculator fees={aiFetchedFees} />
                    ) : (
                        <Card>
                            <CardHeader><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fee Estimator</h2></CardHeader>
                            <CardContent className="text-center">
                                <p className="text-gray-500 dark:text-gray-400 mb-4">
                                    Detailed fee data is not available in our database. Use our AI agent to find the latest approximate fee structure.
                                </p>
                                <Button onClick={handleFetchFees} isLoading={isFetchingFees}>
                                    Calculate Fees with AI
                                </Button>
                                {fetchError && <p className="text-red-500 text-sm mt-4">{fetchError}</p>}
                            </CardContent>
                        </Card>
                    )}

                     {college.entrance_exams && college.entrance_exams.length > 0 && (
                        <Card>
                            <CardHeader>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Entrance Exams</h2>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {college.entrance_exams.map(exam => (
                                        <span key={exam} className="bg-red-500/20 text-red-300 text-sm font-medium px-3 py-1.5 rounded-full">{exam}</span>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                    <Card>
                        <CardHeader>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Relevant Programs</h2>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {college.relevant_programs.map(program => (
                                    <li key={program} className="flex items-center">
                                        <span className="h-2 w-2 rounded-full bg-primary mr-3"></span>
                                        <span className="text-gray-700 dark:text-gray-300">{program}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default CollegeDetailPage;
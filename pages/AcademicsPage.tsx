import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { EntranceExam, AcademicsData } from '../types';
import Card, { CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AcademicsPage: React.FC = () => {
    const navigate = useNavigate();
    const { 
        setAcademics, 
        addHistoryEvent,
        academicsData: existingAcademicsData,
        isJuniorStudent,
    } = useAppContext();

    const [tenthMarks, setTenthMarks] = useState(existingAcademicsData?.tenth_marks || '');
    const [twelfthMarks, setTwelfthMarks] = useState(existingAcademicsData?.twelfth_marks || '');
    const [entranceExams, setEntranceExams] = useState<EntranceExam[]>(existingAcademicsData?.entrance_exams || [
        { name: 'JEE Main', score: '' },
        { name: 'NEET', score: '' }
    ]);
    const [customExamName, setCustomExamName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleExamChange = (index: number, field: 'name' | 'score', value: string) => {
        const newExams = [...entranceExams];
        newExams[index][field] = value;
        setEntranceExams(newExams);
    };

    const addExam = () => {
        if (customExamName.trim() && !entranceExams.some(e => e.name.toLowerCase() === customExamName.trim().toLowerCase())) {
            setEntranceExams([...entranceExams, { name: customExamName.trim(), score: '' }]);
            setCustomExamName('');
        }
    };
    
    const removeExam = (index: number) => {
        setEntranceExams(entranceExams.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!tenthMarks) {
            setError('Please fill in your 10th grade marks.');
            return;
        }
        
        setIsLoading(true);
        setError(null);

        const academicsData: AcademicsData = {
            tenth_marks: tenthMarks,
            twelfth_marks: twelfthMarks,
            entrance_exams: entranceExams.filter(e => e.score.trim() !== ''),
            // Preserve existing data not edited on this page
            stream_recommendation: existingAcademicsData?.stream_recommendation,
            stream_aptitude_result: existingAcademicsData?.stream_aptitude_result,
            college_preferences: existingAcademicsData?.college_preferences,
        };

        try {
            await setAcademics(academicsData);
            await addHistoryEvent('Saved Academic Profile', 'assessment');
            navigate('/assessment'); // The next step is always back to the journey hub
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred while saving.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <>
            {isLoading && <LoadingSpinner message="Saving your profile..." />}
            <div className="flex justify-center">
                <Card className="w-full max-w-3xl animate-fade-in-up">
                    <form onSubmit={handleSubmit}>
                        <CardHeader>
                            <h1 className="text-3xl font-bold">Academic Profile</h1>
                            <p className="text-gray-400 mt-1">
                                Let's start with your academic details to personalize your recommendations.
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input 
                                    label="10th Grade Marks (e.g., 95% or 10 CGPA)"
                                    value={tenthMarks}
                                    onChange={(e) => setTenthMarks(e.target.value)}
                                    placeholder="Enter your percentage or GPA"
                                    required
                                />
                                <Input 
                                    label="12th Grade Marks (e.g., 92% or A Grade)"
                                    value={twelfthMarks}
                                    onChange={(e) => setTwelfthMarks(e.target.value)}
                                    placeholder="Enter your percentage or Grade"
                                    disabled={isJuniorStudent}
                                />
                            </div>

                            {!isJuniorStudent && <>
                            <div>
                                <h2 className="text-xl font-semibold mb-4">Entrance Exam Scores</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Please add scores for any entrance exams you have taken. You can leave the score blank for exams you haven't taken.</p>
                                <div className="space-y-4">
                                    {entranceExams.map((exam, index) => (
                                        <div key={index} className="flex items-center gap-4">
                                            <Input 
                                                value={exam.name}
                                                onChange={(e) => handleExamChange(index, 'name', e.target.value)}
                                                className="flex-1"
                                                aria-label="Exam Name"
                                            />
                                            <Input 
                                                value={exam.score}
                                                onChange={(e) => handleExamChange(index, 'score', e.target.value)}
                                                placeholder="Enter score/rank"
                                                className="flex-1"
                                                aria-label="Exam Score"
                                            />
                                            <button type="button" onClick={() => removeExam(index)} className="w-11 h-11 flex-shrink-0 rounded-lg bg-gray-200 dark:bg-gray-700/60 text-red-500 dark:text-red-400 hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-colors flex items-center justify-center text-xl font-bold" aria-label={`Remove ${exam.name} exam`}>
                                                &times;
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 pt-4 border-t border-glow-border flex items-center gap-4">
                                     <Input 
                                        value={customExamName}
                                        onChange={(e) => setCustomExamName(e.target.value)}
                                        placeholder="Add another exam name (e.g., UCEED)"
                                        className="flex-1"
                                    />
                                    <Button type="button" variant="secondary" onClick={addExam}>
                                        Add Exam
                                    </Button>
                                </div>
                            </div>
                            </>}
                            {error && <p className="text-red-500 mt-4 text-center">{error}</p>}
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                            <Button variant="secondary" onClick={() => navigate('/assessment')}>Back to Journey</Button>
                            <Button type="submit" size="lg" isLoading={isLoading} variant="cta">
                                 Save & Continue
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </>
    );
};
export default AcademicsPage;
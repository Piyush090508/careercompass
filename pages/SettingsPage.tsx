import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import Card, { CardContent, CardHeader, CardFooter } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import HistoryItem from '../components/settings/HistoryItem';

const SettingsPage: React.FC = () => {
    const { user, updateUser, clearCurrentUserData, currentEducation, history, deleteHistoryEvents, clearUserHistoryAndAssessments } = useAppContext();
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [education, setEducation] = useState(currentEducation || '');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isClearingHistory, setIsClearingHistory] = useState(false);
    const [isResetting, setIsResetting] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
        }
        setEducation(currentEducation || '');
    }, [user, currentEducation]);

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        await updateUser({ name, currentEducation: education });
        alert('Profile updated successfully!');
    };
    
    const handleClearData = async () => {
        if (window.confirm("Are you sure? This will delete all your assessment data and log you out. This action cannot be undone.")) {
            setIsResetting(true);
            try {
                await clearCurrentUserData();
                // No need to set loading to false, as the user will be logged out and redirected.
            } catch (error) {
                console.error("Failed to reset account:", error);
                alert('Failed to reset your account data. Please try again.');
                setIsResetting(false);
            }
        }
    };
    
    const handleClearHistory = async () => {
        if (window.confirm("Are you sure you want to clear all your history and assessment data? Your profile information will be kept. This action cannot be undone.")) {
            setIsClearingHistory(true);
            try {
                await clearUserHistoryAndAssessments();
                alert('Your history and assessment data have been cleared successfully.');
                setSelectedIds([]);
            } catch (error) {
                alert('Failed to clear data. Please try again.');
                console.error("Failed to clear history and assessments:", error);
            } finally {
                setIsClearingHistory(false);
            }
        }
    };

    const handleSelect = (id: string) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleDelete = async () => {
        if (selectedIds.length === 0) return;
        if (window.confirm(`Are you sure you want to delete ${selectedIds.length} history item(s)? This action cannot be undone.`)) {
            await deleteHistoryEvents(selectedIds);
            setSelectedIds([]);
        }
    };

    return (
        <div className="animate-fade-in-up space-y-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Settings</h1>

            {/* Profile Settings Card */}
            <Card>
                <form onSubmit={handleProfileUpdate}>
                    <CardHeader>
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Profile Information</h2>
                        <p className="text-gray-500 dark:text-gray-400">Update your account's profile information.</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Input 
                            label="Full Name"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <Input 
                            label="Email Address"
                            id="email"
                            value={email}
                            disabled
                            className="disabled:opacity-50"
                        />
                        <Input
                            label="Current Education"
                            id="education"
                            value={education}
                            onChange={(e) => setEducation(e.target.value)}
                            placeholder="e.g., 12th Grade Science, B.Tech CSE 1st Year"
                        />
                    </CardContent>
                    <CardFooter className="text-right">
                        <Button type="submit">Save Changes</Button>
                    </CardFooter>
                </form>
            </Card>

            {/* History Card */}
            <Card>
                <CardHeader className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Journey History</h2>
                        <p className="text-gray-500 dark:text-gray-400">Review your activity timeline.</p>
                    </div>
                     {selectedIds.length > 0 && (
                        <Button
                            variant="secondary"
                            className="bg-red-600/20 text-red-300 border-red-500/50 hover:bg-red-600/40"
                            onClick={handleDelete}
                        >
                            Delete Selected ({selectedIds.length})
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    {history.length > 0 ? (
                        <div className="relative">
                            <div className="absolute left-[22px] top-2 h-full w-0.5 bg-gray-300 dark:bg-gray-700/50" aria-hidden="true"></div>
                            {history.map(activity => (
                                <HistoryItem 
                                    key={activity.id} 
                                    activity={activity}
                                    isSelected={selectedIds.includes(activity.id)}
                                    onSelect={handleSelect}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500 dark:text-gray-400">No activity yet. Start by taking an assessment!</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Danger Zone Card */}
            <Card className="border-red-500/50">
                 <CardHeader>
                    <h2 className="text-2xl font-semibold text-red-500 dark:text-red-400">Danger Zone</h2>
                    <p className="text-gray-500 dark:text-gray-400">Manage your application data.</p>
                </CardHeader>
                <CardContent className="space-y-4 divide-y divide-red-500/20">
                     <div className="flex items-center justify-between pt-4 first:pt-0">
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Clear History & Assessments</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
                                Permanently delete all your assessment answers, reports, and activity history. Your profile information will be kept.
                            </p>
                        </div>
                        <Button 
                            variant="secondary" 
                            className="bg-yellow-600/20 text-yellow-300 border-yellow-500/50 hover:bg-yellow-600/40"
                            onClick={handleClearHistory}
                            isLoading={isClearingHistory}
                        >
                            Clear All History
                        </Button>
                    </div>
                    <div className="flex items-center justify-between pt-4">
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Reset Account</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">Permanently delete all of your assessment results, history, and settings. This will also log you out.</p>
                        </div>
                        <Button 
                            variant="secondary" 
                            className="bg-red-600/20 text-red-300 border-red-500/50 hover:bg-red-600/40"
                            onClick={handleClearData}
                            isLoading={isResetting}
                        >
                            Reset My Data
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SettingsPage;
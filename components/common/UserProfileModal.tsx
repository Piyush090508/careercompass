import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import Card, { CardContent, CardFooter, CardHeader } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';

interface UserProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
    const { user, updateUser, currentEducation } = useAppContext();
    const [name, setName] = useState(user?.name || '');
    const [education, setEducation] = useState(currentEducation || '');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setName(user?.name || '');
            setEducation(currentEducation || '');
        }
    }, [user, currentEducation, isOpen]);

    if (!isOpen) return null;

    const handleSave = async () => {
        setIsSaving(true);
        await updateUser({ name, currentEducation: education });
        setIsSaving(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="w-full max-w-md" onClick={e => e.stopPropagation()}>
                <Card>
                    <CardHeader>
                        <h2 className="text-2xl font-bold">Your Profile</h2>
                        <p className="text-gray-400">View and edit your personal information.</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Input 
                            label="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                         <Input 
                            label="Email Address"
                            value={user?.email || ''}
                            disabled
                            className="disabled:opacity-50"
                        />
                         <Input 
                            label="Current Education"
                            value={education}
                            onChange={(e) => setEducation(e.target.value)}
                            placeholder="e.g., 12th Grade Science, B.Tech CSE 1st Year"
                        />
                    </CardContent>
                    <CardFooter className="flex justify-end space-x-2">
                        <Button variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button onClick={handleSave} isLoading={isSaving}>Save Changes</Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
};

export default UserProfileModal;
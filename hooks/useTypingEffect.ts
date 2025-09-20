import { useState, useEffect } from 'react';

/**
 * A custom React hook that simulates a typing effect for a given string.
 * @param textToType The full string that should be typed out.
 * @param interKeyStrokeDurationInMs The delay in milliseconds between each character.
 * @returns The currently visible part of the text.
 */
export const useTypingEffect = (textToType: string, interKeyStrokeDurationInMs: number = 30) => {
    const [currentText, setCurrentText] = useState('');

    useEffect(() => {
        // If there's no text to type, reset and do nothing.
        if (!textToType) {
            setCurrentText('');
            return;
        }

        setCurrentText(''); // Start with a blank slate
        let i = 0;
        const intervalId = setInterval(() => {
            if (i < textToType.length) {
                // Using slice is slightly more robust than appending char by char
                setCurrentText(textToType.slice(0, i + 1));
                i++;
            } else {
                clearInterval(intervalId);
            }
        }, interKeyStrokeDurationInMs);

        // Cleanup function to clear the interval when the component unmounts
        // or when the text to type changes.
        return () => clearInterval(intervalId);

    }, [textToType, interKeyStrokeDurationInMs]);

    return currentText;
};

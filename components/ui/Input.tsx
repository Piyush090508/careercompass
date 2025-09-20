import React, { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const Input: React.FC<InputProps> = ({ label, id, className = '', ...props }) => {
  return (
    <div>
      {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{label}</label>}
      <input
        id={id}
        className={`block w-full px-4 py-2.5 border border-gray-300/50 rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white/50 dark:bg-gray-800/50 dark:border-gray-700/50 dark:placeholder-gray-400 dark:text-white transition-all duration-200 ${className}`}
        {...props}
      />
    </div>
  );
};

export default Input;
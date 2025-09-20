import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'cta';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  ...props
}) => {
  const baseStyles = 'relative rounded-lg font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-dark disabled:opacity-60 disabled:cursor-not-allowed transition-transform duration-200 ease-[cubic-bezier(0,0,0,1)] [transform-style:preserve-3d]';
  
  const sizeStyles = {
    sm: { wrapper: 'h-10 text-sm', top: 'px-4 h-10', edge: 'h-10' },
    md: { wrapper: 'h-11 text-base', top: 'px-5 h-11', edge: 'h-11' },
    lg: { wrapper: 'h-14 text-lg', top: 'px-8 h-14', edge: 'h-14' },
  };
  
  const variantStyles = {
    primary: {
      top: 'bg-primary text-white border-b-[1px] border-primary-600',
      edge: 'bg-primary-600',
      ring: 'focus-visible:ring-primary',
    },
    secondary: {
      top: 'bg-gray-700 text-white border-b-[1px] border-gray-800',
      edge: 'bg-gray-800',
      ring: 'focus-visible:ring-gray-400',
    },
    ghost: {
      top: 'bg-transparent text-gray-300',
      edge: 'bg-transparent',
      ring: 'focus-visible:ring-gray-400',
    },
    cta: {
      top: 'bg-accent text-brand-dark border-b-[1px] border-green-600',
      edge: 'bg-green-600',
      ring: 'focus-visible:ring-accent',
    },
  };

  const selectedSize = sizeStyles[size];
  const selectedVariant = variantStyles[variant];

  return (
    <button
      className={`${baseStyles} ${selectedSize.wrapper} ${className} group`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      <span className={`absolute bottom-0 left-0 w-full h-full rounded-lg transition-transform duration-200 ease-[cubic-bezier(0,0,0,1)] ${selectedVariant.edge} group-hover:translate-y-[-0.12rem] group-active:translate-y-0 translate-y-[-0.22rem]`}></span>
      <span className={`relative flex items-center justify-center w-full h-full rounded-lg text-center transition-transform duration-200 ease-[cubic-bezier(0,0,0,1)] ${selectedVariant.top} ${selectedVariant.ring} group-hover:translate-y-[-0.22rem] group-active:translate-y-0 translate-y-[-0.32rem]`}>
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : null}
        <span className="relative z-10">{children}</span>
      </span>
    </button>
  );
};

export default Button;
import React, { ReactNode, useRef, useEffect, HTMLAttributes } from 'react';

// Fix: Update CardProps to accept standard div attributes like onClick.
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className = '', tilt = false, ...props }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tilt || !cardRef.current) return;
    const card = cardRef.current;

    const handleMouseMove = (e: MouseEvent) => {
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = e.clientX - left - width / 2;
      const y = e.clientY - top - height / 2;
      
      const rotateX = (y / height) * -20;
      const rotateY = (x / width) * 20;

      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    const handleMouseLeave = () => {
      card.style.transform = `rotateX(0deg) rotateY(0deg)`;
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [tilt]);

  return (
    <div 
      ref={cardRef}
      className={`bg-white/40 dark:bg-gray-900/40 backdrop-blur-xl rounded-2xl shadow-lg dark:shadow-2xl dark:shadow-black/20 border border-gray-200/80 dark:border-glow-border relative overflow-hidden transition-transform duration-300 ease-out ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
      {...props}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-glow via-transparent to-glow opacity-10 dark:opacity-30"></div>
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export const CardHeader: React.FC<Pick<CardProps, 'children' | 'className'>> = ({ children, className = '' }) => {
  return (
    <div className={`p-4 sm:p-6 border-b border-gray-200/80 dark:border-glow-border ${className}`}>
      {children}
    </div>
  );
};

export const CardContent: React.FC<Pick<CardProps, 'children' | 'className'>> = ({ children, className = '' }) => {
  return (
    <div className={`p-4 sm:p-6 ${className}`}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<Pick<CardProps, 'children' | 'className'>> = ({ children, className = '' }) => {
  return (
    <div className={`p-4 sm:p-6 bg-gray-50/50 dark:bg-glow/50 border-t border-gray-200/80 dark:border-glow-border ${className}`}>
      {children}
    </div>
  );
};

export default Card;
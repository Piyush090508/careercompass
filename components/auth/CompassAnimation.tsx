import React from 'react';

interface LogoAnimationProps {
  className?: string;
}

const LogoAnimation: React.FC<LogoAnimationProps> = ({ className = '' }) => {
  return (
    <div className={`compass-container ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Compass Base */}
        <g>
          <circle id="compass-circle" cx="50" cy="50" r="48" className="compass-draw stroke-gray-500 dark:stroke-glow-border" fill="none" strokeWidth="3" />
        </g>
        
        {/* Cardinal Directions */}
        <g className="compass-lines-draw stroke-gray-400 dark:stroke-gray-600" strokeWidth="1.5">
          <line x1="50" y1="5" x2="50" y2="15" />
          <line x1="50" y1="95" x2="50" y2="85" />
          <line x1="5" y1="50" x2="15" y2="50" />
          <line x1="95" y1="50" x2="85" y2="50" />
        </g>

        {/* Cardinal Letters */}
        <g
          className="compass-cardinal-text fill-gray-600 dark:fill-gray-400 font-sans font-bold"
          style={{ fontSize: '16px' }}
          textAnchor="middle"
        >
          <text x="50" y="28">N</text>
          <text x="50" y="82">S</text>
          <text x="22" y="55">W</text>
          <text x="78" y="55">E</text>
        </g>
        
        {/* Needle */}
        <g id="compass-needle" className="compass-needle-animate">
          <path d="M 50 50 L 50 10" className="stroke-primary" strokeWidth="4" strokeLinecap="round" style={{ filter: 'url(#glow)' }} />
          <path d="M 50 50 L 50 90" className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="50" r="5" className="fill-gray-800 dark:fill-white" />
        </g>
      </svg>
    </div>
  );
};

export default LogoAnimation;
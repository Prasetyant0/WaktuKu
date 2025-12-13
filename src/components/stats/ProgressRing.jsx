import React from 'react';

const ProgressRing = ({
  percentage,
  size = 120,
  strokeWidth = 8,
  color = 'blue',
  label,
  delay = 0
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const colorConfig = {
    blue: 'stroke-blue-500',
    green: 'stroke-green-500',
    purple: 'stroke-purple-500',
    orange: 'stroke-orange-500'
  };

  const strokeColor = colorConfig[color] || colorConfig.blue;

  return (
    <div
      className="flex flex-col items-center animate-scale-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-slate-700/50"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${strokeColor} transition-all duration-1000 ease-out`}
            style={{
              strokeDashoffset: offset,
              transition: 'stroke-dashoffset 1s ease-out'
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{percentage}%</span>
        </div>
      </div>
      {label && (
        <span className="mt-2 text-sm text-slate-300 text-center">{label}</span>
      )}
    </div>
  );
};

export default ProgressRing;

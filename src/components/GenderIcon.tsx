import React from 'react';

interface GenderIconProps {
  gender: '男' | '女';
  className?: string;
  colored?: boolean;
}

/**
 * Clean vector ♂ / ♀ symbol icon (replaces ugly face emojis)
 */
export const GenderIcon: React.FC<GenderIconProps> = ({
  gender,
  className = 'w-3.5 h-3.5',
  colored = true,
}) => {
  if (gender === '男') {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} shrink-0 ${colored ? 'text-sky-400' : 'text-current'}`}
      >
        <circle cx="8.2" cy="11.8" r="4.8" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M11.8 8.2L16.5 3.5M16.5 3.5H12.3M16.5 3.5V7.7"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0 ${colored ? 'text-rose-400' : 'text-current'}`}
    >
      <circle cx="10" cy="7.5" r="4.8" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M10 12.5V17.8M7.3 15.4H12.7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

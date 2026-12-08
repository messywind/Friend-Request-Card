import React from 'react';

interface SocialLogoProps {
  className?: string;
  colored?: boolean;
}

/**
 * Minimal solid QQ Penguin silhouette vector logo (matches Figure 3)
 */
export const QqLogoIcon: React.FC<SocialLogoProps> = ({
  className = 'w-4 h-4',
  colored = true,
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="QQ"
    className={`${className} shrink-0 ${colored ? 'text-[#12B7F5]' : 'text-current'}`}
  >
    <path
      fill="currentColor"
      d="M50 4C32 4 21.4 18 21.2 42C17 52 11 66 11.2 76C11.3 80.5 13 81 15.5 78.5C17.5 76 19 74 20.8 72C20.6 80 24 86 29 89.5C22 91 19.5 93 20 94.8C20.6 96.8 30 96.6 44 95.6C47 95 49 94.6 50 94.6C51 94.6 53 95 56 95.6C70 96.6 79.4 96.8 80 94.8C80.5 93 78 91 71 89.5C76 86 79.4 80 79.2 72C81 74 82.5 76 84.5 78.5C87 81 88.7 80.5 88.8 76C89 66 83 52 78.8 42C78.6 18 68 4 50 4Z"
    />
  </svg>
);

/**
 * Dual overlapping WeChat speech-bubbles vector logo with transparent eye cutouts (matches Figure 4)
 */
export const WechatLogoIcon: React.FC<SocialLogoProps> = ({
  className = 'w-4 h-4',
  colored = true,
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="WeChat"
    className={`${className} shrink-0 ${colored ? 'text-[#07C160]' : 'text-current'}`}
  >
    {/* Back Larger Bubble with exact crescent cutout & 2 transparent eyes */}
    <path
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M71.61 35.68C69.18 21.66 54.62 11 37 11C17.67 11 2 23.98 2 40C2 48.88 6.82 56.83 14.42 62.15L10.1 76.8L24.35 67.12C28.32 68.34 32.57 69 37 69C37.21 69 37.43 69 37.64 69C36.89 66.77 36.5 64.42 36.5 62C36.5 47.36 50.6 35.5 68 35.5C69.22 35.5 70.42 35.56 71.61 35.68ZM25 36.2C27.49 36.2 29.5 34.19 29.5 31.7C29.5 29.21 27.49 27.2 25 27.2C22.51 27.2 20.5 29.21 20.5 31.7C20.5 34.19 22.51 36.2 25 36.2ZM48.5 36.2C50.99 36.2 53 34.19 53 31.7C53 29.21 50.99 27.2 48.5 27.2C46.01 27.2 44 29.21 44 31.7C44 34.19 46.01 36.2 48.5 36.2Z"
    />
    {/* Front Smaller Bubble with 2 transparent eyes */}
    <path
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M68 38.5C52.54 38.5 40 49.02 40 62C40 74.98 52.54 85.5 68 85.5C72.02 85.5 75.84 84.79 79.3 83.5L90.2 91.6L87.15 79.1C92.64 74.81 96 68.74 96 62C96 49.02 83.46 38.5 68 38.5ZM58.6 59.8C60.75 59.8 62.5 58.05 62.5 55.9C62.5 53.75 60.75 52 58.6 52C56.45 52 54.7 53.75 54.7 55.9C54.7 58.05 56.45 59.8 58.6 59.8ZM77.4 59.8C79.55 59.8 81.3 58.05 81.3 55.9C81.3 53.75 79.55 52 77.4 52C75.25 52 73.5 53.75 73.5 55.9C73.5 58.05 75.25 59.8 77.4 59.8Z"
    />
  </svg>
);

import React from "react";

export const PLATFORM_BRAND: Record<string, string> = {
  LinkedIn: "#0A66C2",
  "X / Twitter": "#000000",
  X: "#000000",
  Twitter: "#000000",
  Instagram: "#DD2A7B",
  Facebook: "#1877F2",
  YouTube: "#FF0000",
  Threads: "#000000",
};

export function PlatformLogo({
  platform,
  size = 18,
}: {
  platform: string;
  size?: number;
}) {
  const s = size;
  switch (platform) {
    case "LinkedIn":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="LinkedIn">
          <rect width="24" height="24" rx="4" fill="#0A66C2" />
          <path
            fill="#fff"
            d="M7.1 9.5h2.6v8.4H7.1zM8.4 5.6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.4 9.5H14v1.2c.4-.7 1.3-1.4 2.7-1.4 2.9 0 3.4 1.9 3.4 4.4v4.2h-2.6v-3.7c0-.9 0-2-1.3-2s-1.5 1-1.5 2v3.7h-2.6V9.5z"
          />
        </svg>
      );
    case "X / Twitter":
    case "X":
    case "Twitter":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="X">
          <rect width="24" height="24" rx="4" fill="#000" />
          <path
            fill="#fff"
            d="M17.5 5.5h2.3l-5 5.7 5.9 7.3h-4.6L12.5 14l-4.1 4.5H6L11.4 12 5.7 5.5h4.7l3.2 4.2 4-4.2zm-.8 11.6h1.3L8.4 6.8H7l9.7 10.3z"
          />
        </svg>
      );
    case "Instagram":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="Instagram">
          <defs>
            <linearGradient id="igGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="40%" stopColor="#DD2A7B" />
              <stop offset="75%" stopColor="#8134AF" />
              <stop offset="100%" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#igGrad)" />
          <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="16.3" cy="7.7" r="1" fill="#fff" />
        </svg>
      );
    case "Facebook":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="Facebook">
          <rect width="24" height="24" rx="12" fill="#1877F2" />
          <path
            fill="#fff"
            d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.7c0-.9.3-1.5 1.5-1.5h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.3H8v3h2.6V21h2.9z"
          />
        </svg>
      );
    case "YouTube":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="YouTube">
          <rect x="1" y="5" width="22" height="14" rx="4" fill="#FF0000" />
          <path d="M10 8.5v7l6-3.5z" fill="#fff" />
        </svg>
      );
    case "Threads":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="Threads">
          <rect width="24" height="24" rx="6" fill="#000" />
          <path
            fill="none"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            d="M16.5 11.5c-.3-2.4-2-3.7-4.2-3.7-2.4 0-4 1.4-4 3.4 0 2 1.5 2.9 3.4 3.2 2.2.3 4.1-.4 4.1-2.3 0-1.6-1.4-2.7-3.6-2.7-1.5 0-2.6.6-3.1 1.6"
          />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label={platform}>
          <rect width="24" height="24" rx="4" fill="#888" />
        </svg>
      );
  }
}

export default PlatformLogo;

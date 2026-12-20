import React from 'react';

export function RippleLogo({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="14" stroke="#2BB5A0" strokeWidth="1.5" strokeOpacity="0.45" />
      <circle cx="16" cy="16" r="9.5" stroke="#2BB5A0" strokeWidth="1.5" strokeOpacity="0.75" />
      <path
        d="M16 7.5C11.8 10.2 10 14.3 11.4 18.4C12.3 21 14.2 22.6 16.2 23.2C18.5 22.5 20.4 20.6 21.1 17.9C22.1 14.1 20.1 10.2 16 7.5Z"
        fill="#0F3D2E"
      />
      <path
        d="M16 11.5V22.8M16 16.2L19 13.7M16 18.4L13.3 16.2"
        stroke="#FBF6EC"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

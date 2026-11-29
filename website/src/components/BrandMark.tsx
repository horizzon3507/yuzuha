export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 11.5L38 19.5L24 27.5L10 19.5L24 11.5Z"
        fill="#E6C29F"
        stroke="#E6C29F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 16V10.4C19.5 9.6 20.3 9.1 21 9.5L27.5 13.2C28.1 13.6 28.5 14.2 28.5 14.9V20.5"
        stroke="#14120B"
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 16V10.4C19.5 9.6 20.3 9.1 21 9.5L27.5 13.2C28.1 13.6 28.5 14.2 28.5 14.9V20.5"
        stroke="#F5E6D3"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 22.5L21.8 30V43L8.5 35.5V22.5Z"
        fill="#C99362"
        stroke="#C99362"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M39.5 22.5L26.2 30V43L39.5 35.5V22.5Z"
        fill="#9A6B42"
        stroke="#9A6B42"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

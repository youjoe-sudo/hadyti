export default function Heart({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 29"
      aria-hidden="true"
      className={`inline-block h-[0.92em] w-[0.92em] align-[-0.1em] ${className}`}
    >
      <path
        d="M16 27.6C13.1 25.4 2 17.6 2 10.1 2 5.6 5.6 2 9.9 2c2.6 0 4.7 1.3 6.1 3.2C17.4 3.3 19.5 2 22.1 2 26.4 2 30 5.6 30 10.1c0 7.5-11.1 15.3-14 17.5z"
        fill="#F7F3EC"
        stroke="rgba(0,0,0,0.14)"
        strokeWidth="0.7"
      />
    </svg>
  );
}

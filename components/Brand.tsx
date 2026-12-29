export default function Brand() {
  return (
    <span className="brand">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="brand-tile" />
        <circle cx="11" cy="16" r="5" className="brand-coin" />
        <path d="M18 11l5 5-5 5" className="brand-arrow" />
      </svg>
      Rilis
    </span>
  );
}

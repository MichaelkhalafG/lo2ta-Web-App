/** A forward arrow that points to the inline end (← in Arabic, → in English): the boards' thin drawn arrow, 18 × 10. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" width="18" height="10" viewBox="0 0 18 10" className={`shrink-0 rtl:-scale-x-100 ${className}`}>
      <path d="M0 5h17M13 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** A location mark for today, shared by the time axis and the current job's date. */
export function Onward({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="5.6" />
      <circle cx="8" cy="8" r="1.7" />
    </svg>
  );
}

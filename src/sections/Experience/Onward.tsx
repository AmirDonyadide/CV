/**
 * The end of a job that goes on: the open top of its bar, under a chevron that looks ahead. The tip of the chevron
 * is where today is, and nothing of the mark reaches past it.
 */
export function Onward({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 10 14" aria-hidden="true" focusable="false">
      <path d="M0.6 14V7.4L5 3.4L9.4 7.4V14" />
      <path d="M-2.2 7.2L5 0.8L12.2 7.2" />
    </svg>
  );
}

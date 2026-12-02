type UploadProgressRingProps = {
  label: string;
  progress?: number;
};

export default function UploadProgressRing({ label, progress }: UploadProgressRingProps) {
  const percent = Math.round((progress ?? 0) * 100);

  return (
    <span
      className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/25"
      role="progressbar"
      aria-label={label}
      aria-valuenow={progress === undefined ? undefined : percent}
    >
      <span className="relative grid size-9 place-items-center rounded-full bg-white text-[9px] font-semibold text-orange-700">
        <svg aria-hidden="true" className="absolute inset-0 size-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="none" stroke="#ffedd5" strokeWidth="3" />
          <circle
            className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
            cx="18" cy="18" r="15" fill="none" stroke="#f97316" strokeWidth="3"
            pathLength="100" strokeDasharray="100" strokeDashoffset={100 - percent}
          />
        </svg>
        {progress === undefined ? "…" : `${percent}%`}
      </span>
    </span>
  );
}

// Circular Enquiry Leak Score gauge (0–100). Pure SVG, no client JS.
export function ScoreDial({
  score,
  size = 200,
}: {
  score: number;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  // Higher score = healthier. Red (leaky) → amber → green.
  const color =
    clamped >= 70 ? "#16a34a" : clamped >= 45 ? "#d97706" : "#dc2626";
  const band =
    clamped >= 70 ? "Healthy" : clamped >= 45 ? "Leaking" : "High Leak";

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-neutral-200 dark:text-neutral-800"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold tabular-nums" style={{ color }}>
            {clamped}
          </span>
          <span className="text-sm text-neutral-500">out of 100</span>
        </div>
      </div>
      <span
        className="mt-3 rounded-full px-3 py-1 text-sm font-semibold"
        style={{ color, backgroundColor: `${color}1a` }}
      >
        {band}
      </span>
    </div>
  );
}

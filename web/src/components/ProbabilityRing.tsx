import { useStrings } from "@/contexts/LanguageContext";

const SIZE = 168;
const STROKE = 13;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface ProbabilityRingProps {
  /** Already the number to display: the spam score, or its complement when clean. */
  value: number;
  isSpam: boolean;
}

/**
 * The score as a ring that sweeps up to it.
 *
 * The resting strokeDashoffset is the real score, and the `ring` keyframe only supplies
 * the empty starting point, so a browser that skips the animation still shows the right
 * number and a correctly filled ring.
 */
export function ProbabilityRing({ value, isSpam }: ProbabilityRingProps) {
  const t = useStrings();
  const percent = value * 100;
  const caption = isSpam ? t.spamScore : t.notSpamScore;
  const colour = isSpam ? "hsl(var(--spam))" : "hsl(var(--safe))";

  return (
    <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
      <svg
        width={SIZE}
        height={SIZE}
        className="-rotate-90"
        role="img"
        aria-label={`${percent.toFixed(1)}% — ${caption}`}
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          className="stroke-muted"
          fill="none"
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          stroke={colour}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          className="animate-ring"
          style={{
            strokeDashoffset: CIRCUMFERENCE * (1 - value),
            filter: `drop-shadow(0 0 10px ${colour})`,
            ["--ring-circumference" as string]: CIRCUMFERENCE,
          }}
        />
      </svg>
      {/* px-7 keeps the caption inside the ring; longer translations wrap rather than clip. */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-7">
        <span className="text-4xl font-extrabold tabular-nums tracking-tight">
          {percent.toFixed(1)}
          <span className="text-2xl">%</span>
        </span>
        <span className="text-balance text-center text-[0.65rem] font-medium uppercase leading-tight tracking-wide text-muted-foreground">
          {caption}
        </span>
      </div>
    </div>
  );
}

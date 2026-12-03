import { useStrings } from "@/contexts/LanguageContext";
import type { UiStrings } from "@/i18n/strings";

export type RobotState = "idle" | "reading" | "thinking" | "spam" | "safe";

const CAPTION_KEYS: Record<RobotState, keyof UiStrings> = {
  idle: "robotIdle",
  reading: "robotReading",
  thinking: "robotThinking",
  spam: "robotSpam",
  safe: "robotSafe",
};

/** The mouth carries most of the expression, so each state draws its own. */
function Mouth({ state }: { state: RobotState }) {
  if (state === "thinking") {
    return (
      <g className="robot-dots" fill="currentColor">
        <circle cx="50" cy="78" r="3" />
        <circle cx="60" cy="78" r="3" />
        <circle cx="70" cy="78" r="3" />
      </g>
    );
  }
  if (state === "spam") {
    return <path d="M48 82 Q60 72 72 82" fill="none" strokeWidth="4" strokeLinecap="round" />;
  }
  if (state === "safe") {
    return <path d="M48 75 Q60 85 72 75" fill="none" strokeWidth="4" strokeLinecap="round" />;
  }
  return <rect x="48" y="75" width="24" height="5" rx="2.5" fill="currentColor" stroke="none" />;
}

/**
 * The model, with a face.
 *
 * Every state is a CSS animation selected by `data-state`, not a JS timeline: the
 * resting SVG is already a complete, readable robot, so if animation never runs the
 * face is still there and still correct for the state.
 */
export function RobotAvatar({ state }: { state: RobotState }) {
  const t = useStrings();
  const caption = t[CAPTION_KEYS[state]] as string;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        className="robot"
        data-state={state}
        viewBox="0 0 120 108"
        width="132"
        height="119"
        role="img"
        aria-label={caption}
      >
        <g className="robot-head">
          <line className="robot-antenna" x1="60" y1="30" x2="60" y2="16" strokeWidth="3" strokeLinecap="round" />
          <circle className="robot-bulb" cx="60" cy="11" r="5.5" />

          <rect className="robot-ear" x="12" y="50" width="9" height="22" rx="4.5" />
          <rect className="robot-ear" x="99" y="50" width="9" height="22" rx="4.5" />

          <rect className="robot-shell" x="21" y="30" width="78" height="64" rx="20" strokeWidth="3" />
          <rect className="robot-visor" x="29" y="40" width="62" height="30" rx="15" />

          <g className="robot-eye">
            <circle className="robot-pupil" cx="46" cy="55" r="6" />
          </g>
          <g className="robot-eye">
            <circle className="robot-pupil" cx="74" cy="55" r="6" />
          </g>

          <g className="robot-mouth">
            <Mouth state={state} />
          </g>
        </g>
      </svg>

      <p className="robot-caption text-center text-xs font-medium uppercase tracking-wider" aria-live="polite">
        {caption}
      </p>
    </div>
  );
}

/**
 * A static colour wash behind the page.
 *
 * This started out as three blurred, continuously animating blobs. That starved the
 * compositor badly enough that the page painted blank, and a permanently moving
 * background is a distraction and a battery cost anyway. The gradients stay; the
 * motion moved to where it carries meaning (entrances, the score ring, press states).
 */
export function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="aurora-blob aurora-blob--one" />
      <div className="aurora-blob aurora-blob--two" />
      <div className="aurora-blob aurora-blob--three" />
    </div>
  );
}

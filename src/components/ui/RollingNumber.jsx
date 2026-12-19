/** Slot-machine number: digits roll up from below and settle on the value when `run` turns true. */
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * One rolling digit (slot machine): a column of 0-9 repeated several times.
 * When `run` turns true it slides to the target digit in the last round,
 * fast at first and slowing down at the end (with a small settle bounce).
 */
function RollingDigit({ digit, run, loops, duration, delay }) {
  const column = Array.from({ length: loops + 1 }, () => DIGITS).flat();
  const target = loops * 10 + digit;

  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-top" aria-hidden="true">
      <span
        className="flex flex-col"
        style={{
          transform: `translate3d(0, ${run ? -target : 0}em, 0)`,
          transition: run ? `transform ${duration}ms cubic-bezier(0.16, 0.84, 0.3, 1.06) ${delay}ms` : 'none',
          willChange: 'transform',
        }}
      >
        {column.map((d, i) => (
          <span key={i} className="block h-[1em] leading-none">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Splits "+50,000" into rolling digits and fixed symbols. */
export default function RollingNumber({ value, run, baseDelay = 0 }) {
  let digitIndex = 0;

  return (
    // dir="ltr": the page is RTL, without this "+50,000" would render backwards
    <span dir="ltr" className="inline-flex items-start leading-none tabular-nums" aria-label={value}>
      {[...value].map((ch, i) => {
        if (!/\d/.test(ch)) {
          return (
            <span key={i} aria-hidden="true" className="inline-block h-[1em] leading-none">
              {ch}
            </span>
          );
        }
        const n = digitIndex++;
        return (
          <RollingDigit
            key={i}
            digit={Number(ch)}
            run={run}
            loops={2 + n} // each next digit spins one more round
            duration={1400 + n * 220} // and lands a little later: left to right
            delay={baseDelay}
          />
        );
      })}
    </span>
  );
}


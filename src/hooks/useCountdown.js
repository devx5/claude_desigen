import { useCallback, useEffect, useState } from 'react';

/** const [secondsLeft, start] = useCountdown();  start(60) -> counts down to 0 */
export function useCountdown() {
  const [deadline, setDeadline] = useState(0);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (!deadline) return undefined;
    const tick = () => {
      const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) setDeadline(0);
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [deadline]);

  const start = useCallback((seconds) => {
    setLeft(seconds);
    setDeadline(Date.now() + seconds * 1000);
  }, []);

  return [left, start];
}

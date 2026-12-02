// Small shared pieces: the logo, a step header, safe browser storage and a count-up number.

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

/** A posting card with a highlighter stroke and a tick: read the posting, check it, trust it. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="TouTouLe">
      <rect width="40" height="40" rx="12" fill="#e2f27c" />
      <rect x="10" y="8" width="20" height="24" rx="4" fill="#121412" />
      <rect x="14" y="13" width="12" height="2" rx="1" fill="#6c716b" />
      <rect className="logo-mark" x="13" y="18" width="14" height="4.5" rx="2.25" fill="#e2f27c" />
      <rect x="14" y="26" width="8" height="2" rx="1" fill="#6c716b" />
      <circle cx="29" cy="29" r="6.5" fill="#e2f27c" stroke="#121412" strokeWidth="2" />
      <path d="M26.2 29.2l2 2 3.6-4" stroke="#121412" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Tone = 'input' | 'output' | 'you';

/** Every section says what it is: its step, its name, whether it is input or output, one line. */
export function StepHeader(props: { n: number; title: string; hint: string; tag: string; tone: Tone }) {
  return (
    <div className="step">
      <span className={`num t-${props.tone}`}>{props.n}</span>
      <div className="step-text">
        <h2>
          {props.title} <span className={`tag t-${props.tone}`}>{props.tag}</span>
        </h2>
        <p>{props.hint}</p>
      </div>
    </div>
  );
}

/** localStorage that never throws: private windows and blocked storage just forget. */
export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage is a convenience here, never a requirement */
    }
  },
};

/** A number that counts up to its value whenever the value changes. */
export function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduce]);
  return <span className="tnum">{shown}</span>;
}

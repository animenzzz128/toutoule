import type { LucideIcon } from 'lucide-react';
import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

// Small shared pieces: the logo, safe browser storage, shared motion, a count-up number, icon tiles and step labels.

/** A posting card with a highlighter stroke and a tick: read the posting, check it, trust it. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="TouTouLe">
      <rect className="lg-lime" width="40" height="40" rx="12" />
      <rect className="lg-ink" x="10" y="8" width="20" height="24" rx="4" />
      <rect className="lg-grey" x="14" y="13" width="12" height="2" rx="1" />
      <rect className="lg-lime logo-mark" x="13" y="18" width="14" height="4.5" rx="2.25" />
      <rect className="lg-grey" x="14" y="26" width="8" height="2" rx="1" />
      <circle className="lg-tick" cx="29" cy="29" r="6.5" strokeWidth="2" />
      <path className="lg-check" d="M26.2 29.2l2 2 3.6-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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

/** Shared motion: one entrance, a beat apart per region, and the springs indicators use. */
export const ease = [0.2, 0.8, 0.2, 1] as const;
export const enter = {
  hidden: { opacity: 0, y: 16 },
  shown: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.08 * i, duration: 0.5, ease } }),
};
export const slide = { type: 'spring', stiffness: 380, damping: 30 } as const;

/** A number that counts up to its value whenever the value changes. */
export function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, { duration: 0.9, ease, onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [value, reduce]);
  return <span className="tnum">{shown}</span>;
}

type Tone = 'input' | 'output' | 'you';

/** An icon in a small round tile, drawn in the tone of the part it heads. */
export function Coin({ icon: Icon, tone }: { icon: LucideIcon; tone: Tone | 'plain' }) {
  return (
    <span className={`coin c-${tone}`} aria-hidden="true">
      <Icon size={16} strokeWidth={2} />
    </span>
  );
}

/**
 * A step's heading: its number, its name, and a tag that says whose part it is (what you put
 * in, what TouTouLe gives back, or your call), each with its own icon.
 */
export function StepLabel(props: { id: string; n: number; title: string; tag: string; tone: Tone; icon: LucideIcon }) {
  const Icon = props.icon;
  return (
    <div className="step">
      <span className={`num t-${props.tone}`} aria-hidden="true">{props.n}</span>
      <h2 id={props.id}>{props.title}</h2>
      <span className={`tag t-${props.tone}`}><Icon size={13} aria-hidden="true" />{props.tag}</span>
    </div>
  );
}

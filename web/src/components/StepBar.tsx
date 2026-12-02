import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { Strings } from '../i18n';

// The three steps' sections, in page order, and the tone each step is drawn in.
const STEPS = [
  { id: 'step-input', tone: 't-input' },
  { id: 'step-result', tone: 't-output' },
  { id: 'step-decide', tone: 't-you' },
] as const;

/**
 * On phones the page is one long column, so the three steps also sit in a bar at the bottom:
 * tap one to jump to it, and the step on screen is marked. CSS hides the bar on wider screens.
 */
export function StepBar({ t }: { t: Strings }) {
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const labels = [t.s1, t.s2, t.s3];

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The current step is the last one whose top has passed the upper part of the screen;
      // at the very bottom of the page it is the last step, however short that step is.
      let i = 0;
      STEPS.forEach((s, k) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) i = k;
      });
      const height = document.documentElement.scrollHeight;
      const atEnd = height > innerHeight + 4 && innerHeight + scrollY >= height - 4;
      setCurrent(atEnd ? STEPS.length - 1 : i);
    };
    // requestAnimationFrame: recompute at most once per drawn frame, not on every scroll event.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav className="stepbar" aria-label={t.steps}>
      {STEPS.map((s, i) => (
        <button
          key={s.id}
          aria-current={current === i ? 'step' : undefined}
          onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })}
        >
          {current === i && <motion.span layoutId="stepbar-bg" className="stepbar-bg" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className={`num ${s.tone}`}>{i + 1}</span>
          <span className="stepbar-label">{labels[i]}</span>
        </button>
      ))}
    </nav>
  );
}

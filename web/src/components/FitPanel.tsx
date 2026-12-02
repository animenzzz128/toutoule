import { Target } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { Strings } from '../i18n';
import type { Case } from '../types';
import { Coin, CountUp } from '../ui';

/**
 * Fit for each résumé version as one row each; pick a row to see its three dimensions and the
 * reasons. Secondary on purpose: the score is not calibrated (D-010).
 */
export function FitPanel({ c, t, weights }: { c: Case; t: Strings; weights: Record<string, number> }) {
  const v = c.view;
  const [picked, setPicked] = useState<string | null>(null);
  const sel = v.scores.find((s) => s.resume_version === (picked ?? v.recommended_version)) ?? v.scores[0];
  return (
    <section className="panel fit" aria-labelledby="h-fit">
      <div className="panel-head">
        <Coin icon={Target} tone="output" />
        <div>
          <h2 id="h-fit" className="panel-title">{t.fitTitle}</h2>
          <p className="note-line">{t.fitPanelHint}</p>
        </div>
      </div>
      <ul className="versions">
        {v.scores.map((s, i) => {
          const best = s.resume_version === v.recommended_version;
          const name = t.versions[s.resume_version] ?? s.resume_version;
          return (
            <li key={s.resume_version}>
              <motion.button
                className="version"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={s.resume_version === sel.resume_version}
                aria-label={`${name} ${s.score}${best ? `, ${t.best}` : ''}`}
                onClick={() => setPicked(s.resume_version)}
              >
                <span className="version-name">
                  {name}
                  {best && <span className="best">{t.best}</span>}
                </span>
                <span className="track" aria-hidden="true">
                  <motion.span
                    className="fill"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: s.score / 100 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.3 + i * 0.12 }}
                  />
                </span>
                <span className="score"><CountUp value={s.score} /></span>
              </motion.button>
            </li>
          );
        })}
      </ul>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={sel.resume_version} className="dims" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {Object.entries(weights).map(([k, w]) => (
            <div className="dim" key={k}>
              <span>{t.dims[k] ?? k} <small>{w}%</small></span>
              <span className="tnum">{sel.dimensions[k].score}/10</span>
              <span className="meter" aria-hidden="true">
                <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: sel.dimensions[k].score / 10 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
              </span>
            </div>
          ))}
          <details>
            <summary>{t.why}</summary>
            {Object.keys(weights).map((k) => (
              <p key={k}><b>{t.dims[k] ?? k}.</b> {sel.dimensions[k].reason}</p>
            ))}
          </details>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

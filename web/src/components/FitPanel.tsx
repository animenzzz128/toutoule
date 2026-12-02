import { Target } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { Strings } from '../i18n';
import type { Case } from '../types';

/** Fit for each résumé version as pill bars; tap one to see its dimensions and reasons. */
export function FitPanel({ c, t, weights }: { c: Case; t: Strings; weights: Record<string, number> }) {
  const v = c.view;
  const [picked, setPicked] = useState<string | null>(null);
  const sel = v.scores.find((s) => s.resume_version === (picked ?? v.recommended_version)) ?? v.scores[0];
  return (
    <div className="side-card">
      <div className="card-head">
        <span className="ic"><Target size={15} /></span>
        <div><h3>{t.fitTitle}</h3><p>{t.fitPanelHint}</p></div>
      </div>
      <div className="bars">
        {v.scores.map((s, i) => {
          const best = s.resume_version === v.recommended_version;
          const name = t.versions[s.resume_version] ?? s.resume_version;
          return (
            <button
              key={s.resume_version}
              className={'bar' + (best ? ' best' : '')}
              aria-pressed={s.resume_version === sel.resume_version}
              aria-label={`${name} ${s.score}`}
              onClick={() => setPicked(s.resume_version)}
            >
              <span className="val tnum">{s.score}</span>
              <span className="track">
                <motion.span
                  className="fill"
                  initial={{ height: 0 }}
                  animate={{ height: `${s.score}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.2 + i * 0.12 }}
                />
              </span>
              <span className="bar-name">{name}{best && <em>{t.best}</em>}</span>
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={sel.resume_version}
          className="dims"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {Object.entries(weights).map(([k, w]) => (
            <div className="dim" key={k}>
              <span>{t.dims[k] ?? k} <small>{w}%</small></span>
              <span className="tnum">{sel.dimensions[k].score}/10</span>
              <span className="meter">
                <motion.i initial={{ width: 0 }} animate={{ width: `${sel.dimensions[k].score * 10}%` }} transition={{ duration: 0.6 }} />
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
    </div>
  );
}

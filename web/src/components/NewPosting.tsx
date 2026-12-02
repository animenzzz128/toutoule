import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Strings } from '../i18n';
import type { Case } from '../types';

const MIN_CHARS = 200; // the same guard the Streamlit page and the CLI apply
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

type Phase = 'input' | 'short' | 'run' | 'nolive';

/**
 * Paste a posting. The public app has no model behind it, so a sample replays its saved run
 * step by step, and anything else is told plainly that live analysis is not connected.
 * Pasted text never leaves the browser.
 */
export function NewPosting(props: { open: boolean; t: Strings; cases: Case[]; onClose: () => void; onReplay: (id: string) => void }) {
  const { open, t, cases, onClose, onReplay } = props;
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('input');
  const [done, setDone] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setPhase('input');
      setDone(0);
      d.showModal?.();
    }
    if (!open && d.open) d.close?.();
  }, [open]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = squash(text);
    if (clean.length < MIN_CHARS) return setPhase('short');
    const match = cases.find((c) => squash(c.source) === clean);
    setPhase('run');
    setDone(0);
    if (!match) return later(() => setPhase('nolive'), 700);
    const step = (i: number) => {
      setDone(i);
      if (i < t.runSteps.length) later(() => step(i + 1), 550);
      else later(() => onReplay(match.id), 450);
    };
    later(() => step(1), 550);
  };

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="np-title">
      <form className="dlg" onSubmit={submit}>
        <div className="dlg-head">
          <h2 id="np-title">{t.newPosting}</h2>
          <button type="button" className="icon-btn" aria-label={t.close} onClick={onClose}><X size={18} /></button>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'input' || phase === 'short' ? (
            <motion.div key="in" className="dlg-body" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <textarea aria-label={t.paste} placeholder={t.paste} value={text} onChange={(e) => setText(e.target.value)} />
              {phase === 'short' && <div className="note" role="alert">{t.short}</div>}
              <div className="chips">
                <span>{t.samples}</span>
                {cases.map((c) => (
                  <button type="button" key={c.id} className="tab" onClick={() => setText(c.source)}>{c.view.company}</button>
                ))}
              </div>
              <div className="row">
                <button type="button" className="btn no" onClick={onClose}>{t.cancel}</button>
                <button type="submit" className="btn yes">{t.run}</button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="run" className="dlg-body" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <ol className="runsteps">
                {t.runSteps.map((s, i) => {
                  const state = phase === 'nolive' ? '' : i < done ? 'ok' : i === done ? 'on' : '';
                  return (
                    <motion.li key={s} className={state} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.08 } }}>
                      <span className="dot">
                        {i < done && phase !== 'nolive' && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                            <Check size={12} />
                          </motion.span>
                        )}
                      </span>
                      {s}
                    </motion.li>
                  );
                })}
              </ol>
              {phase === 'nolive' && (
                <>
                  <div className="note" role="alert">{t.notLive}</div>
                  <div className="row"><button type="button" className="btn no" onClick={() => setPhase('input')}>{t.back}</button></div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </dialog>
  );
}

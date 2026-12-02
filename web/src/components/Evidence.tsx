import { Check, Quote } from 'lucide-react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Strings } from '../i18n';
import type { Case } from '../types';
import { Coin, ease, slide } from '../ui';

interface Mark {
  key: string;
  start: number;
  end: number;
  flag: boolean;
}

/** Every highlight the engine located. A field or flag with no span gets no highlight. */
export function marksFor(c: Case): Mark[] {
  const out: Mark[] = [];
  for (const f of [...c.view.critical, ...c.view.other]) {
    if (f.stated && f.span) out.push({ key: f.name, start: f.span[0], end: f.span[1], flag: false });
  }
  for (const f of c.view.flags) {
    if (f.span) out.push({ key: 'flag-' + f.rule_id, start: f.span[0], end: f.span[1], flag: true });
  }
  return out;
}

/** The posting cut at every highlight edge, so overlapping quotes still each get a mark. */
function segments(text: string, marks: Mark[]) {
  const cuts = [...new Set([0, text.length, ...marks.flatMap((m) => [m.start, m.end])])].sort((a, b) => a - b);
  return cuts.slice(0, -1).map((a, i) => {
    const b = cuts[i + 1];
    return { a, text: text.slice(a, b), cover: marks.filter((m) => m.start <= a && m.end >= b) };
  });
}

export function Evidence(props: { c: Case; t: Strings; active: string | null; setActive: (k: string | null) => void }) {
  const { c, t, active, setActive } = props;
  const [scope, setScope] = useState<'key' | 'all'>('key');
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const parts = useMemo(() => segments(c.source, marksFor(c)), [c]);
  const fields = scope === 'key' ? c.view.critical : [...c.view.critical, ...c.view.other];

  useEffect(() => {
    const el = box.current;
    if (!el || !active) return;
    const mark = [...el.querySelectorAll<HTMLElement>('mark')].find((m) => m.dataset.keys?.split(' ').includes(active));
    if (!mark) return;
    el.scrollTo({ top: mark.offsetTop - el.clientHeight / 3, behavior: reduce ? 'auto' : 'smooth' });
    mark.classList.remove('pulse');
    void mark.offsetWidth; // restart the pulse animation on a repeated pick
    mark.classList.add('pulse');
  }, [active, c.id, reduce]);

  return (
    <div className="evidence panel">
      <div className="evidence-head">
        <div className="panel-head">
          <Coin icon={Quote} tone="output" />
          <div>
            <h3>{t.evidence}</h3>
            <p className="note-line">{t.evidenceHint}</p>
          </div>
        </div>
        <LayoutGroup id="scope">
          <span className="seg" role="group" aria-label={t.evidence}>
            {(['key', 'all'] as const).map((s) => (
              <button key={s} aria-pressed={scope === s} onClick={() => setScope(s)}>
                {scope === s && <motion.span layoutId="seg-bg" className="seg-bg" transition={slide} />}
                <span>{s === 'key' ? t.key : t.all}</span>
              </button>
            ))}
          </span>
        </LayoutGroup>
      </div>

      <ul className="fields">
        {fields.map((f, i) => (
          <motion.li key={f.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.04, duration: 0.35, ease }}>
            {f.stated ? (
              <motion.button
                className={'field' + (active === f.name ? ' active' : '')}
                aria-pressed={active === f.name}
                onClick={() => setActive(active === f.name ? null : f.name)}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.98 }}
              >
                <small>{t.fields[f.name] ?? f.name}</small>
                <b>{f.value}</b>
                {f.span && <span className="found" role="img" aria-label={t.verified} title={t.verified}><Check size={14} /></span>}
              </motion.button>
            ) : (
              <div className="field static">
                <small>{t.fields[f.name] ?? f.name}</small>
                <span className="ns">{t.notStated}</span>
              </div>
            )}
          </motion.li>
        ))}
      </ul>

      <div className="source" ref={box} tabIndex={0} aria-label={t.postingText}>
        {parts.map((p) => {
          if (!p.cover.length) return p.text;
          const keys = p.cover.map((m) => m.key);
          const cls = [p.cover.some((m) => m.flag) ? 'flag' : '', active && keys.includes(active) ? 'on' : ''].join(' ').trim();
          return (
            <mark
              key={p.a}
              data-keys={keys.join(' ')}
              className={cls || undefined}
              onClick={() => setActive(keys[(keys.indexOf(active ?? '') + 1) % keys.length])}
            >
              {p.text}
            </mark>
          );
        })}
      </div>
    </div>
  );
}

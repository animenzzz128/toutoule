import { FileText, ShieldAlert, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import type { Strings } from '../i18n';
import type { Case } from '../types';
import { Coin, CountUp, ease } from '../ui';

/**
 * The answer first: what the tested rules flag, and how many deal-breaker facts the posting
 * states. Each flag jumps to the sentence that triggered it.
 */
export function Verdict({ c, t, active, onFlag }: { c: Case; t: Strings; active: string | null; onFlag: (key: string) => void }) {
  const v = c.view;
  const stated = v.critical.filter((f) => f.stated).length;
  return (
    <div className="verdict panel">
      <div className="verdict-flags">
        <div className="panel-head">
          <Coin icon={ShieldAlert} tone="you" />
          <div>
            <h3>{t.flags}</h3>
            <p className="note-line">{t.flagsHint}</p>
          </div>
        </div>
        {v.flags.length ? (
          <ul className="flaglist">
            {v.flags.map((f, i) => {
              const key = 'flag-' + f.rule_id;
              return (
                <motion.li key={f.rule_id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1, duration: 0.4, ease }}>
                  <motion.button className="flagrow" aria-pressed={active === key} onClick={() => onFlag(key)} whileHover={{ x: 3 }} whileTap={{ scale: 0.99 }}>
                    <span className={`sev ${f.severity}`}>{t.sev[f.severity]} {f.rule_id}</span>
                    <span>{t.rules[f.rule_id] ?? f.rule_id}</span>
                  </motion.button>
                </motion.li>
              );
            })}
          </ul>
        ) : (
          <motion.p className="clear" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 18 }}>
            <ShieldCheck size={22} aria-hidden="true" />
            {t.noFlags}
          </motion.p>
        )}
      </div>
      <div className="verdict-facts">
        <div className="panel-head">
          <Coin icon={FileText} tone="plain" />
          <div>
            <h3>{t.facts}</h3>
            <p className="note-line">{t.factsHint}</p>
          </div>
        </div>
        <p className="figure">
          <CountUp value={stated} />
          <small> / {v.critical.length}</small>
        </p>
        {/* One segment per deal-breaker field, named on hover: which ones the posting states. */}
        <ul className="segments" aria-hidden="true">
          {v.critical.map((f, i) => (
            <motion.li
              key={f.name}
              className={f.stated ? 'on' : ''}
              title={`${t.fields[f.name] ?? f.name}: ${f.stated ? f.value : t.notStated}`}
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ delay: 0.25 + i * 0.06, type: 'spring', stiffness: 320, damping: 22 }}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

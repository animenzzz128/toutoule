import { FileText, ShieldAlert, ShieldCheck, Target } from 'lucide-react';
import { motion } from 'motion/react';
import type { Strings } from '../i18n';
import type { Case } from '../types';
import { CountUp } from '../ui';

const pill = {
  hidden: { scaleY: 0, opacity: 0 },
  shown: (i: number) => ({ scaleY: 1, opacity: 1, transition: { delay: 0.15 + i * 0.05, type: 'spring' as const, stiffness: 320, damping: 22 } }),
};

/** The three outputs at a glance: how much the posting states, the best fit, the rule flags. */
export function ResultCards({ c, t, onFlag }: { c: Case; t: Strings; onFlag: (key: string) => void }) {
  const v = c.view;
  const stated = v.critical.filter((f) => f.stated).length;
  const best = v.scores.reduce((m, s) => (s.score > m.score ? s : m), v.scores[0]);
  return (
    <div className="cards">
      <motion.div className="card" whileHover={{ y: -3 }}>
        <div className="card-head">
          <span className="ic"><FileText size={15} /></span>
          <div><h3>{t.facts}</h3><p>{t.factsHint}</p></div>
        </div>
        <div className="big">
          <b><CountUp value={stated} /></b>
          <small>{t.of} {v.critical.length}</small>
        </div>
        <div className="pills" aria-hidden="true">
          {v.critical.map((f, i) => (
            <motion.i key={f.name} className={f.stated ? '' : 'off'} custom={i} variants={pill} initial="hidden" animate="shown" />
          ))}
        </div>
      </motion.div>

      <motion.div className="card lime" whileHover={{ y: -3 }}>
        <div className="card-head">
          <span className="ic"><Target size={15} /></span>
          <div><h3>{t.fit}</h3><p>{t.fitHint}</p></div>
        </div>
        <div className="big">
          <b><CountUp value={best.score} /></b>
          <small>/ 100<br />{t.versions[best.resume_version] ?? best.resume_version}</small>
        </div>
        <div className="pills" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <motion.i key={i} className={i < Math.round(best.score / 10) ? '' : 'off'} custom={i} variants={pill} initial="hidden" animate="shown" />
          ))}
        </div>
      </motion.div>

      <motion.div className="card dark" whileHover={{ y: -3 }}>
        <div className="card-head">
          <span className="ic"><ShieldAlert size={15} /></span>
          <div><h3>{t.flags}</h3><p>{t.flagsHint}</p></div>
        </div>
        {v.flags.length ? (
          <div className="flaglist">
            {v.flags.map((f, i) => (
              <motion.button
                key={f.rule_id}
                className="flagrow"
                onClick={() => onFlag('flag-' + f.rule_id)}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0, transition: { delay: 0.25 + i * 0.1 } }}
                whileHover={{ x: 3 }}
              >
                <span className={`sev ${f.severity}`}>{t.sev[f.severity]} {f.rule_id}</span>
                <span>{t.rules[f.rule_id] ?? f.rule_id}</span>
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="clear"><ShieldCheck size={28} /><span>{t.noFlags}</span></div>
        )}
      </motion.div>
    </div>
  );
}

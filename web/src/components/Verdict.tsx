import type { Strings } from '../i18n';
import type { Case } from '../types';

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
        <h3>{t.flags}</h3>
        <p className="note-line">{t.flagsHint}</p>
        {v.flags.length ? (
          <ul className="flaglist">
            {v.flags.map((f) => {
              const key = 'flag-' + f.rule_id;
              return (
                <li key={f.rule_id}>
                  <button className="flagrow" aria-pressed={active === key} onClick={() => onFlag(key)}>
                    <span className={`sev ${f.severity}`}>{t.sev[f.severity]} {f.rule_id}</span>
                    <span>{t.rules[f.rule_id] ?? f.rule_id}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="clear">{t.noFlags}</p>
        )}
      </div>
      <div className="verdict-facts">
        <h3>{t.facts}</h3>
        <p className="figure tnum">
          {stated}<small> / {v.critical.length}</small>
        </p>
        <p className="note-line">{t.factsHint}</p>
      </div>
    </div>
  );
}

import { Check, CircleCheck, CircleX } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { Strings } from '../i18n';
import type { Case, Decision as D } from '../types';

/**
 * Approve or reject. The same two rules the Streamlit page enforces: a rejection needs a
 * reason, and a HARD flag must be confirmed before approving. Nothing leaves the browser.
 */
export function Decision(props: { c: Case; t: Strings; decision?: D; onDecide: (d: D) => void; onUndo: () => void }) {
  const { c, t, decision, onDecide, onUndo } = props;
  const hard = c.view.flags.some((f) => f.severity === 'HARD');
  const [reason, setReason] = useState('');
  const [hardOk, setHardOk] = useState(false);
  return (
    <AnimatePresence mode="wait" initial={false}>
      {decision ? (
        <motion.div key="done" className="status-wrap" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 22 }}>
          <div className={'status ' + decision.action} role="status">
            <motion.span className="status-ic" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.1, type: 'spring', stiffness: 400, damping: 14 }}>
              {decision.action === 'approved' ? <CircleCheck size={18} aria-hidden="true" /> : <CircleX size={18} aria-hidden="true" />}
            </motion.span>
            <span>
              {decision.action === 'approved' ? t.approved : t.rejected}
              {decision.reason ? `${t.colon}${t.reasons[decision.reason]}` : ''}
            </span>
            <button onClick={onUndo}>{t.undo}</button>
          </div>
          <p className="fine">{t.stored}</p>
        </motion.div>
      ) : (
        <motion.div key="form" className="decide" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {hard && (
            <label className="check" htmlFor="hard-ok">
              <input id="hard-ok" type="checkbox" checked={hardOk} onChange={(e) => setHardOk(e.target.checked)} />
              {t.hard}
            </label>
          )}
          <motion.button className="btn yes" disabled={hard && !hardOk} onClick={() => onDecide({ action: 'approved' })} whileTap={{ scale: 0.97 }}>
            <Check size={17} aria-hidden="true" />{t.approve}
          </motion.button>
          <select id="reason" aria-label={t.reason} value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="">{t.reason}</option>
            {Object.entries(t.reasons).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          <motion.button className="btn no" disabled={!reason} onClick={() => onDecide({ action: 'rejected', reason })} whileTap={{ scale: 0.97 }}>
            {t.reject}
          </motion.button>
          <p className="fine">{t.s3hint}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

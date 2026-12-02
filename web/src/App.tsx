import { ArrowUpRight, CircleHelp, Moon, Plus } from 'lucide-react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Decision } from './components/Decision';
import { Evidence } from './components/Evidence';
import { FitPanel } from './components/FitPanel';
import { NewPosting } from './components/NewPosting';
import { Verdict } from './components/Verdict';
import { StepBar } from './components/StepBar';
import { STRINGS, type Lang } from './i18n';
import { startTour } from './tour';
import type { Data, Decision as D } from './types';
import { Logo, store } from './ui';

// Motion reports a change of state and nothing else: short, no springs, no entrance.
export const quick = { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] as const };

export function App({ data, autoTour = true }: { data: Data; autoTour?: boolean }) {
  const [lang, setLang] = useState<Lang>(() => store.get('ttl-lang', navigator.language?.startsWith('zh') ? 'zh' : 'en'));
  const t = STRINGS[lang];
  const [id, setId] = useState(data.cases[0].id);
  const [active, setActive] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, D>>(() => store.get('ttl-decisions', {}));
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState('');

  const c = data.cases.find((x) => x.id === id) ?? data.cases[0];
  const v = c.view;

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    store.set('ttl-lang', lang);
  }, [lang]);
  useEffect(() => {
    if (!autoTour || store.get('ttl-toured', false)) return;
    const h = window.setTimeout(() => startTour(t, () => store.set('ttl-toured', true)), 900);
    return () => clearTimeout(h);
    // only on the first render: a language switch must not restart the guide
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!toast) return;
    const h = window.setTimeout(() => setToast(''), 2400);
    return () => clearTimeout(h);
  }, [toast]);

  const pick = (next: string) => {
    setId(next);
    setActive(null);
  };
  const decide = (d: D) => {
    const next = { ...decisions, [c.id]: d };
    setDecisions(next);
    store.set('ttl-decisions', next);
  };
  const undo = () => {
    const next = { ...decisions };
    delete next[c.id];
    setDecisions(next);
    store.set('ttl-decisions', next);
  };
  const toggleTheme = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    store.set('ttl-theme', root.dataset.theme);
  };

  return (
    <MotionConfig reducedMotion="user" transition={quick}>
      <header className="topbar">
        <div className="wrap topbar-in">
          <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0 }); }}>
            <Logo size={28} />
            <span>{t.brand}</span>
          </a>
          <nav className="tools" aria-label="App">
            <button className="btn ghost" onClick={() => setDialog(true)}><Plus size={16} aria-hidden="true" />{t.newPosting}</button>
            <button className="icon-btn" aria-label={t.guide} title={t.guide} onClick={() => startTour(t, () => store.set('ttl-toured', true))}><CircleHelp size={18} aria-hidden="true" /></button>
            <button className="icon-btn" aria-label={t.theme} title={t.theme} onClick={toggleTheme}><Moon size={18} aria-hidden="true" /></button>
            <button className="icon-btn lang" aria-label="Language / 语言" onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}>{t.langLabel}</button>
          </nav>
        </div>
      </header>

      <main className="wrap main" id="top">
        <h1 className="headline">{t.h1}</h1>

        <section id="step-input" className="picker" aria-labelledby="h-input">
          <h2 id="h-input" className="sr-only">{t.s1}</h2>
          <LayoutGroup id="cases">
            <div className="tabs" role="group" aria-label={t.s1}>
              {data.cases.map((x) => (
                <button key={x.id} className="tab" aria-pressed={x.id === id} onClick={() => pick(x.id)}>
                  {x.view.company}
                  {x.id === id && <motion.span layoutId="tab-line" className="tab-line" />}
                </button>
              ))}
              <button className="tab add" onClick={() => setDialog(true)}><Plus size={14} aria-hidden="true" />{t.own}</button>
            </div>
          </LayoutGroup>
          <div className="posting">
            <b title={v.title}>{v.title}</b>
            <span className="meta">{c.resume_language === 'zh' ? t.savedRunZh : t.savedRun}</span>
            {/^https?:\/\//.test(v.url) && (
              <a href={v.url} target="_blank" rel="noopener noreferrer" aria-label={t.open} title={t.open}><ArrowUpRight size={16} aria-hidden="true" /></a>
            )}
          </div>
        </section>

        <div className="layout">
          <section id="step-result" className="result" aria-labelledby="h-result">
            <h2 id="h-result" className="sr-only">{t.s2}</h2>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={c.id} className="result-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div id="step-output"><Verdict c={c} t={t} active={active} onFlag={setActive} /></div>
                <div id="step-evidence"><Evidence c={c} t={t} active={active} setActive={setActive} /></div>
              </motion.div>
            </AnimatePresence>
          </section>

          <aside className="side">
            <section className="panel" id="step-decide" aria-labelledby="h-decide">
              <h2 id="h-decide" className="panel-title">{t.s3}</h2>
              <Decision key={c.id} c={c} t={t} decision={decisions[c.id]} onDecide={decide} onUndo={undo} />
            </section>
            <FitPanel key={c.id} c={c} t={t} weights={data.weights} />
          </aside>
        </div>
      </main>

      <StepBar t={t} />
      <NewPosting
        open={dialog}
        t={t}
        cases={data.cases}
        onClose={() => setDialog(false)}
        onReplay={(next) => {
          setDialog(false);
          pick(next);
          setToast(t.replayed);
        }}
      />
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

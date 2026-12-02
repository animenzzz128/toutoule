import { ArrowUpRight, CircleHelp, FileInput, Gavel, Moon, Plus, Quote, ScanSearch } from 'lucide-react';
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
import { Logo, StepLabel, enter, slide, store } from './ui';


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
    <MotionConfig reducedMotion="user">
      <header className="topbar">
        <div className="wrap topbar-in">
          <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0 }); }}>
            <Logo size={28} />
            <span>{t.brand}</span>
          </a>
          <nav className="tools" aria-label="App">
            <motion.button className="btn ghost" onClick={() => setDialog(true)} whileHover={{ y: -1 }} whileTap={{ y: 1 }}><Plus size={16} aria-hidden="true" />{t.newPosting}</motion.button>
            <button className="icon-btn" aria-label={t.guide} title={t.guide} onClick={() => startTour(t, () => store.set('ttl-toured', true))}><CircleHelp size={18} aria-hidden="true" /></button>
            <button className="icon-btn" aria-label={t.theme} title={t.theme} onClick={toggleTheme}><Moon size={18} aria-hidden="true" /></button>
            <button className="icon-btn lang" aria-label="Language / 语言" onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}>{t.langLabel}</button>
          </nav>
        </div>
      </header>

      <main className="wrap main" id="top">
        <motion.h1 className="headline" variants={enter} custom={0} initial="hidden" animate="shown">
          {t.h1a}{' '}
          <span className="hl">
            <motion.span className="hl-band" aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.45, duration: 0.7, ease: [0.65, 0, 0.35, 1] }} />
            <span className="hl-text">{t.h1b}</span>
          </span>
          <motion.span className="h-tag" aria-hidden="true" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1.05, type: 'spring', stiffness: 260, damping: 14 }}>
            <Quote size={16} />
          </motion.span>
        </motion.h1>

        <motion.section id="step-input" className="picker" aria-labelledby="h-input" variants={enter} custom={1} initial="hidden" animate="shown">
          <StepLabel id="h-input" n={1} title={t.s1} tag={t.input} tone="input" icon={FileInput} />
          <LayoutGroup id="cases">
            <div className="tabs" role="group" aria-label={t.s1}>
              {data.cases.map((x) => (
                <button key={x.id} className="tab" aria-pressed={x.id === id} onClick={() => pick(x.id)}>
                  {x.view.company}
                  {x.id === id && <motion.span layoutId="tab-line" className="tab-line" transition={slide} />}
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
        </motion.section>

        <div className="layout">
          <motion.section id="step-result" className="result" aria-labelledby="h-result" variants={enter} custom={2} initial="hidden" animate="shown">
            <StepLabel id="h-result" n={2} title={t.s2} tag={t.output} tone="output" icon={ScanSearch} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={c.id} className="result-in" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                <div id="step-output"><Verdict c={c} t={t} active={active} onFlag={setActive} /></div>
                <div id="step-evidence"><Evidence c={c} t={t} active={active} setActive={setActive} /></div>
              </motion.div>
            </AnimatePresence>
          </motion.section>

          <motion.aside className="side" variants={enter} custom={3} initial="hidden" animate="shown">
            <section className="panel" id="step-decide" aria-labelledby="h-decide">
              <StepLabel id="h-decide" n={3} title={t.s3} tag={t.you} tone="you" icon={Gavel} />
              <Decision key={c.id} c={c} t={t} decision={decisions[c.id]} onDecide={decide} onUndo={undo} />
            </section>
            <FitPanel key={c.id} c={c} t={t} weights={data.weights} />
          </motion.aside>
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
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 20, x: '-50%' }} transition={slide}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

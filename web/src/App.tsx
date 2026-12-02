import { ArrowUpRight, CircleHelp, House, Moon, Plus, Quote, Check } from 'lucide-react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Decision } from './components/Decision';
import { Evidence } from './components/Evidence';
import { FitPanel } from './components/FitPanel';
import { NewPosting } from './components/NewPosting';
import { ResultCards } from './components/ResultCards';
import { StepBar } from './components/StepBar';
import { STRINGS, type Lang } from './i18n';
import { startTour } from './tour';
import type { Data, Decision as D } from './types';
import { Logo, StepHeader, store } from './ui';

// One orchestrated entrance: the headline, then each step, a beat apart.
const enter = {
  hidden: { opacity: 0, y: 18 },
  shown: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.08 * i, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] as const } }),
};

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
    setToast(d.action === 'approved' ? t.approved : t.rejected);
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
      <div className="page">
        <div className="frame">
          <nav className="rail" aria-label="App">
            <Logo />
            <button className="rail-btn" aria-label={t.s1} title={t.s1} onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}><House size={19} /></button>
            <button className="rail-btn" aria-label={t.newPosting} title={t.newPosting} onClick={() => setDialog(true)}><Plus size={19} /></button>
            <span className="grow" />
            <button className="rail-btn" aria-label={t.guide} title={t.guide} onClick={() => startTour(t, () => store.set('ttl-toured', true))}><CircleHelp size={19} /></button>
            <button className="rail-btn" aria-label={t.theme} title={t.theme} onClick={toggleTheme}><Moon size={19} /></button>
            <button className="rail-btn lang" aria-label="Language / 语言" onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}>{t.langLabel}</button>
          </nav>

          <main className="main">
            <motion.div className="top" variants={enter} custom={0} initial="hidden" animate="shown">
              <h1 className="headline">
                {t.h1a}{' '}
                <motion.span className="h-tag" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 14 }}>
                  <Quote size={18} />
                </motion.span>
                <br />
                {t.h1b}{' '}
                <motion.span className="h-tag light" initial={{ scale: 0, rotate: 20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.55, type: 'spring', stiffness: 260, damping: 14 }}>
                  <Check size={18} />
                </motion.span>
              </h1>
              <motion.button className="cta" onClick={() => setDialog(true)} whileHover={{ y: -2 }} whileTap={{ y: 1 }}>
                <Plus size={16} />{t.newPosting}
              </motion.button>
            </motion.div>

            <div className="grid">
              <div className="col">
                <motion.section id="step-input" variants={enter} custom={1} initial="hidden" animate="shown">
                  <StepHeader n={1} title={t.s1} hint={t.s1hint} tag={t.input} tone="input" />
                  <div className="input">
                    <LayoutGroup id="cases">
                      <div className="tabs" role="group" aria-label={t.s1}>
                        {data.cases.map((x) => (
                          <button key={x.id} className="tab" aria-pressed={x.id === id} onClick={() => pick(x.id)}>
                            {x.id === id && <motion.span layoutId="tab-bg" className="tab-bg" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                            <span>{x.view.company}</span>
                          </button>
                        ))}
                        <button className="tab add" onClick={() => setDialog(true)}><Plus size={14} />{t.own}</button>
                      </div>
                    </LayoutGroup>
                    <div className="posting">
                      <b title={v.title}>{v.title}</b>
                      <span className="pill">{c.resume_language === 'zh' ? t.savedRunZh : t.savedRun}</span>
                      {/^https?:\/\//.test(v.url) && (
                        <a href={v.url} target="_blank" rel="noopener noreferrer" aria-label={t.open} title={t.open}><ArrowUpRight size={16} /></a>
                      )}
                    </div>
                  </div>
                </motion.section>

                <motion.section id="step-result" variants={enter} custom={2} initial="hidden" animate="shown">
                  <StepHeader n={2} title={t.s2} hint={t.s2hint} tag={t.output} tone="output" />
                  <AnimatePresence mode="wait">
                    <motion.div key={c.id} className="output" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                      <div id="step-output"><ResultCards c={c} t={t} onFlag={setActive} /></div>
                      <div id="step-evidence"><Evidence c={c} t={t} active={active} setActive={setActive} /></div>
                    </motion.div>
                  </AnimatePresence>
                </motion.section>
              </div>

              <motion.div className="col side" variants={enter} custom={3} initial="hidden" animate="shown">
                <section className="side-card" id="step-decide">
                  <StepHeader n={3} title={t.s3} hint={t.s3hint} tag={t.you} tone="you" />
                  <Decision key={c.id} c={c} t={t} decision={decisions[c.id]} onDecide={decide} onUndo={undo} />
                </section>
                <FitPanel key={c.id} c={c} t={t} weights={data.weights} />
              </motion.div>
            </div>
          </main>
        </div>
      </div>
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
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 20, x: '-50%' }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

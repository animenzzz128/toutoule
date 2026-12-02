import '@fontsource/inter-tight/300.css';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/source-serif-4/400.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { STRINGS } from './i18n';
import './styles.css';
import type { Data } from './types';
import { Logo, store } from './ui';

const saved = store.get<string | null>('ttl-theme', null);
if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;

/** Loads cases.json (written by `npm run data`) and shows a plain state while it arrives. */
function Root() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const t = STRINGS[store.get('ttl-lang', navigator.language?.startsWith('zh') ? 'zh' : 'en') === 'zh' ? 'zh' : 'en'];
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}cases.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Data) => (d.cases?.length ? setData(d) : setFailed(true)))
      .catch(() => setFailed(true));
  }, []);
  if (data) return <App data={data} />;
  return (
    <div className="boot" role="status">
      <Logo size={56} />
      <p>{failed ? t.loadFailed : t.loading}</p>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);

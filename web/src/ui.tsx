// Small shared pieces: the logo and safe browser storage.

/** A posting card with a highlighter stroke and a tick: read the posting, check it, trust it. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="TouTouLe">
      <rect className="lg-lime" width="40" height="40" rx="12" />
      <rect className="lg-ink" x="10" y="8" width="20" height="24" rx="4" />
      <rect className="lg-grey" x="14" y="13" width="12" height="2" rx="1" />
      <rect className="lg-lime logo-mark" x="13" y="18" width="14" height="4.5" rx="2.25" />
      <rect className="lg-grey" x="14" y="26" width="8" height="2" rx="1" />
      <circle className="lg-tick" cx="29" cy="29" r="6.5" strokeWidth="2" />
      <path className="lg-check" d="M26.2 29.2l2 2 3.6-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** localStorage that never throws: private windows and blocked storage just forget. */
export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage is a convenience here, never a requirement */
    }
  },
};

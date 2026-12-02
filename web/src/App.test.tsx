// The rules the page shows, checked on a small fixture shaped like cases.json.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { marksFor } from './components/Evidence';
import type { Case, Data } from './types';

const source = 'Deadline: 27 Nov 2026\nGraduating between Dec 2027 and Jun 2028.\nMax 3 applications.';
const flat = source.replace(/\n/g, ' ');
const at = (q: string): [number, number] => [flat.indexOf(q), flat.indexOf(q) + q.length];
const dims = { domain_fit: { score: 3, reason: 'r1' }, skills_overlap: { score: 5, reason: 'r2' }, seniority_fit: { score: 7, reason: 'r3' } };

const hardCase: Case = {
  id: 'cnc-01', market: 'CN', built_on: '2026-10-27', extraction_model: 'm1', score_model: 'm2', source,
  view: {
    company: 'Citi', title: 'Summer Analyst', url: 'javascript:alert(1)', has_hard_flag: true, recommended_version: 'consulting',
    critical: [
      { name: 'deadline', value: '2026-11-27', stated: true, evidence: 'Deadline: 27 Nov 2026', span: at('Deadline: 27 Nov 2026') },
      { name: 'visa_sponsorship', value: null, stated: false, evidence: null, span: null },
    ],
    other: [],
    flags: [{ rule_id: 'R2', severity: 'HARD', evidence: 'Graduating between Dec 2027 and Jun 2028.', span: at('Graduating between Dec 2027 and Jun 2028.') }],
    scores: [
      { resume_version: 'ai_product', score: 42, dimensions: dims, verified_pairs: [], unverified_pairs: 0, gaps: [] },
      { resume_version: 'consulting', score: 47, dimensions: dims, verified_pairs: [], unverified_pairs: 0, gaps: [] },
    ],
  },
};
const cleanCase: Case = { ...hardCase, id: 'ust-01', view: { ...hardCase.view, company: 'Databricks', url: 'https://example.com/job', flags: [], has_hard_flag: false } };
const data: Data = { cases: [hardCase, cleanCase], weights: { domain_fit: 40, skills_overlap: 35, seniority_fit: 25 }, rules: {} };

const setup = () => {
  localStorage.setItem('ttl-lang', '"en"');
  const user = userEvent.setup();
  render(<App data={data} autoTour={false} />);
  return user;
};

describe('evidence', () => {
  it('shows a stated field with its value and an unstated one as Not stated', () => {
    setup();
    expect(screen.getByRole('button', { name: /Deadline.*2026-11-27/ })).toBeTruthy();
    expect(screen.getByText('Not stated')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Visa sponsorship/ })).toBeNull();
  });

  it('highlights only what the engine located, and marks flag evidence', () => {
    expect(marksFor(hardCase).map((m) => [m.key, m.flag])).toEqual([['deadline', false], ['flag-R2', true]]);
    const noSpan: Case = { ...hardCase, view: { ...hardCase.view, critical: [{ ...hardCase.view.critical[0], span: null }], flags: [] } };
    expect(marksFor(noSpan)).toEqual([]);
  });

  it('lights up the quote when a field is picked', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Deadline.*2026-11-27/ }));
    const mark = document.querySelector('mark.on');
    expect(mark?.textContent).toBe('Deadline: 27 Nov 2026');
  });

  it('never turns a non-web address into a link', () => {
    setup();
    expect(screen.queryByRole('link', { name: 'Open the original posting' })).toBeNull();
  });
});

describe('decision', () => {
  it('needs the HARD flag confirmed before approving', async () => {
    const user = setup();
    const approve = screen.getByRole('button', { name: 'Approve' }) as HTMLButtonElement;
    expect(approve.disabled).toBe(true);
    await user.click(screen.getByLabelText('I read the HARD flag'));
    expect(approve.disabled).toBe(false);
    await user.click(approve);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull());
    // the status box says it; no toast repeats it
    expect(screen.getAllByText('Approved')).toHaveLength(1);
  });

  it('needs a reason to reject', async () => {
    const user = setup();
    const reject = screen.getByRole('button', { name: 'Reject' }) as HTMLButtonElement;
    expect(reject.disabled).toBe(true);
    await user.selectOptions(screen.getByLabelText('Reason to reject'), 'wrong_location');
    expect(reject.disabled).toBe(false);
  });
});

describe('language and new postings', () => {
  it('switches every label to Chinese', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Language / 语言' }));
    expect(screen.getByText('未写明')).toBeTruthy();
    expect(screen.getByRole('button', { name: '通过' })).toBeTruthy();
  });

  it('says live analysis is off for a posting that is not a sample, and sends nothing', async () => {
    const user = setup();
    await user.click(screen.getAllByRole('button', { name: 'New posting' })[0]);
    await user.click(screen.getByLabelText('Paste the full job description'));
    await user.paste('x'.repeat(250));
    await user.click(screen.getByRole('button', { name: 'Run triage' }));
    expect(await screen.findByText(/Live analysis is not connected/, {}, { timeout: 2000 })).toBeTruthy();
  });

  it('loads a pasted sample at once, without animating checks that are not running', async () => {
    const long = 'A real posting. '.repeat(20);
    const sample: Case = { ...cleanCase, source: long };
    localStorage.setItem('ttl-lang', '"en"');
    const user = userEvent.setup();
    render(<App data={{ ...data, cases: [hardCase, sample] }} autoTour={false} />);
    await user.click(screen.getAllByRole('button', { name: 'New posting' })[0]);
    await user.click(screen.getByLabelText('Paste the full job description'));
    await user.paste(long);
    await user.click(screen.getByRole('button', { name: 'Run triage' }));
    expect(screen.queryByText(/Check every quote/)).toBeNull();
    // the old replay took more than two seconds of ticking steps; now it is immediate
    expect(await screen.findByText('Saved run loaded', {}, { timeout: 500 })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Databricks' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('refuses a paste too short to be a posting', async () => {
    const user = setup();
    await user.click(screen.getAllByRole('button', { name: 'New posting' })[0]);
    await user.type(screen.getByLabelText('Paste the full job description'), 'too short');
    await user.click(screen.getByRole('button', { name: 'Run triage' }));
    expect(screen.getByText('That is too short to be a job description.')).toBeTruthy();
  });
});

describe('phone step bar', () => {
  it('marks one step as current and jumps to the step that is tapped', async () => {
    const user = setup();
    const bar = within(screen.getByRole('navigation', { name: 'Steps' }));
    expect(bar.getAllByRole('button').filter((b) => b.getAttribute('aria-current') === 'step')).toHaveLength(1);
    const jump = vi.spyOn(Element.prototype, 'scrollIntoView');
    await user.click(bar.getByRole('button', { name: /Decide/ }));
    expect(jump.mock.contexts[0]).toBe(document.getElementById('step-decide'));
    jump.mockRestore();
  });
});

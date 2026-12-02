// The first-visit guide, built on driver.js (MIT): it dims the page, lights up one section
// at a time and explains it in a popover.

import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import type { Strings } from './i18n';

const TARGETS = ['#step-input', '#step-output', '#step-evidence', '#step-decide'];

export function startTour(t: Strings, onDone: () => void): void {
  const tour = driver({
    showProgress: true,
    progressText: '{{current}} / {{total}}',
    nextBtnText: t.next,
    prevBtnText: t.prev,
    doneBtnText: t.done,
    popoverClass: 'ttl-pop',
    stagePadding: 8,
    stageRadius: 10,
    smoothScroll: true,
    onDestroyed: onDone,
    steps: TARGETS.map((element, i) => ({
      element,
      popover: { title: t.tour[i][0], description: t.tour[i][1] },
    })),
  });
  tour.drive();
}

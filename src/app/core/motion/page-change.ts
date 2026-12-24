import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';
import { MotionStore } from './motion-store';

/** Runs when the page changes. When only ?search or ?page changed, nothing should move. */
export function onPageChange({ transition, from, to }: ViewTransitionInfo) {
  const samePage = pathOf(from) === pathOf(to);
  if (!samePage && !inject(MotionStore).isCalm()) return;

  // styles/motion.css turns the movement off while this class is here.
  const root = document.documentElement;
  root.classList.add('no-page-movement');
  transition.finished.finally(() => root.classList.remove('no-page-movement')).catch(() => {});
}

function pathOf(route: ActivatedRouteSnapshot): string {
  const own = route.url.join('/');
  return route.firstChild ? `${own}/${pathOf(route.firstChild)}` : own;
}

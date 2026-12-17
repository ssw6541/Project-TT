import type { KeyboardEvent } from 'react';

// Arrow-key navigation for a role="tablist" (WAI-ARIA tabs pattern, automatic activation):
// Left/Right move between tabs, Home/End jump to the ends. Focus moves and the tab is activated by a click().
export function onTabKeys(event: KeyboardEvent<HTMLElement>) {
 const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
 if (!keys.includes(event.key)) return;
 const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
 const at = tabs.indexOf(document.activeElement as HTMLElement);
 if (at < 0 || !tabs.length) return;
 event.preventDefault();
 const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (at + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
 tabs[next].focus();
 tabs[next].click();
}

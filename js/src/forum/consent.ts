/**
 * Cookie consent. The choice ("necessary" or "all") is kept in a first-party
 * cookie for 180 days. Scripts the admin adds with
 * <script type="text/plain" data-alpine-consent="all"> (for example, analytics in
 * Appearance → Custom Header) only run after "Accept all".
 */

const COOKIE = 'alpine_consent';
const MAX_AGE = 180 * 24 * 60 * 60;

export type Consent = 'necessary' | 'all' | null;

const listeners: Array<() => void> = [];

export function getConsent(): Consent {
  const match = document.cookie.match(/(?:^|;\s*)alpine_consent=(necessary|all)/);
  return match ? (match[1] as Consent) : null;
}

export function setConsent(choice: 'necessary' | 'all') {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE}=${choice}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent('alpine:consent', { detail: choice }));
  if (choice === 'all') runConsentedScripts();
  bannerOpen = false;
  m.redraw();
}

let bannerOpen = false;

export function bannerVisible(): boolean {
  return bannerOpen || getConsent() === null;
}

/** Opens the banner again (footer "Cookie settings"). */
export function openCookieSettings() {
  bannerOpen = true;
  listeners.forEach((fn) => fn());
  m.redraw();
}

export function onOpen(fn: () => void) {
  listeners.push(fn);
}

export function runConsentedScripts() {
  document.querySelectorAll<HTMLScriptElement>('script[type="text/plain"][data-alpine-consent="all"]').forEach((blocked) => {
    const script = document.createElement('script');
    for (const attr of Array.from(blocked.attributes)) {
      if (attr.name !== 'type' && attr.name !== 'data-alpine-consent') script.setAttribute(attr.name, attr.value);
    }
    script.text = blocked.text;
    // Inserted scripts load async by default; keep them in page order.
    if (script.src) script.async = false;
    blocked.replaceWith(script);
  });
}

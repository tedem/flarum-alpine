import app from 'flarum/forum/app';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import extractText from 'flarum/common/utils/extractText';

export interface AlpineLink {
  label: string;
  url: string;
  icon?: string;
}

export interface AlpineUser {
  displayName: string;
  slug: string;
  avatarUrl?: string | null;
  color?: string | null;
}

export interface AlpineAttributes {
  edition: 'free' | 'pro';
  nav: AlpineLink[];
  footer: { about: string; links: AlpineLink[]; social: Record<string, string>; stats: boolean; credit: boolean };
  stats: { users: number; discussions: number; posts: number; newest: AlpineUser | null };
  cookie: { enabled: boolean; text: string };
  legal: string[];
  // Pro only.
  announcement?: { enabled: boolean; text: string; link: string | null; style: string; id: string };
  widgets?: string[];
  hoverCards?: boolean;
  listLayout?: 'list' | 'cards';
  hero?: { style: string; cta: string; ctaUrl: string | null };
  backToTop?: boolean;
  readingProgress?: boolean;
  excerpt?: boolean;
  postDetails?: boolean;
  postbit?: 'vertical' | 'horizontal';
  features?: string[];
  pattern?: string;
}

/** The theme's settings and data, sent with the forum. */
export function alpine(): AlpineAttributes {
  return app.forum.attribute<AlpineAttributes>('alpine');
}

export function isPro(): boolean {
  return alpine()?.edition === 'pro';
}

/** Turns a link URL into a router path, or null for links that leave the forum. */
export function routerPath(url: string): string | null {
  const base = app.forum.attribute<string>('baseUrl');
  let path: string | null = url.startsWith(base) ? url.slice(base.length) || '/' : url;
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/admin') || path.startsWith('/api')) path = null;
  // Routes carry the forum's base path when it lives in a folder (/forum).
  const basePath = app.forum.attribute<string>('basePath') || '';
  if (path && basePath && !path.startsWith(basePath + '/') && path !== basePath) path = basePath + path;
  return path;
}

/** Whether the visitor may try to start a discussion (guests get the log-in modal). */
export function canStart(): boolean {
  return app.session.user ? !!app.forum.attribute('canStartDiscussion') : true;
}

/** Opens the composer for a new discussion, as the sidebar button does. */
export function startDiscussion() {
  if (!canStart()) return;
  IndexSidebar.prototype.newDiscussionAction.call({}).catch(() => {});
}

export function isExternal(url: string): boolean {
  return /^https?:\/\//i.test(url) && !url.startsWith(app.forum.attribute<string>('baseUrl'));
}

export function t(key: string, params?: Record<string, unknown>) {
  return app.translator.trans(`tedem-alpine.forum.${key}`, params as any);
}

/** A translation as plain text (for titles, labels, and attributes). */
export function ts(key: string, params?: Record<string, unknown>): string {
  return extractText(t(key, params));
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat(document.documentElement.lang || undefined, { notation: n >= 10000 ? 'compact' : 'standard' }).format(n);
}

import Icon from 'flarum/common/components/Icon';

/** A Font Awesome icon (Flarum 2 replaced the old `icon()` helper with <Icon>). */
export function icon(name: string, attrs: Record<string, unknown> = {}) {
  return m(Icon, { name, ...attrs });
}

/** The decorative background pattern of colored headers (`null` when off). */
export function pattern() {
  const name = alpine()?.pattern || 'dots';
  return name === 'none' ? null : m('span.AlpinePattern', { className: `AlpinePattern--${name}`, 'aria-hidden': 'true' });
}

/** A translation with parameters. */
export function tp(key: string, params: Record<string, unknown>) {
  return app.translator.trans(`tedem-alpine.forum.${key}`, params);
}

/** The Alpine mountain mark (same drawing as the MyBB theme's logo.svg). */
export const ALPINE_MARK =
  '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">' +
  '<path class="AlpineMark-back" d="M30.5 27.5 39 16.5a1.6 1.6 0 0 1 2.6.1L54.5 46h-25Z"/>' +
  '<path class="AlpineMark-front" d="M9.5 46 23.6 18.3a1.6 1.6 0 0 1 2.8 0L40.5 46Z"/>' +
  '<path class="AlpineMark-snow" d="M19.2 27 23.6 18.3a1.6 1.6 0 0 1 2.8 0l4.4 8.7-3.3 2.4L25 26.8l-2.6 2.6Z"/>' +
  '</svg>';

/** The brand mark as a Mithril node. */
export function brandMark() {
  return m('span.AlpineBrand-mark', { 'aria-hidden': 'true' }, m.trust(ALPINE_MARK));
}

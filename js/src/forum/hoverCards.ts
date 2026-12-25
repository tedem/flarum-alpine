import app from 'flarum/forum/app';
import UserCard from 'flarum/forum/components/UserCard';
import User from 'flarum/common/models/User';

/**
 * Pro: profile cards on hover. Hovering an avatar or a user name link for a
 * moment shows the same card as clicking a name on a post.
 */
export default function hoverCards() {
  let timer: number | undefined;
  let hideTimer: number | undefined;
  let root: HTMLDivElement | null = null;
  let current: string | null = null;

  const hide = () => {
    window.clearTimeout(timer);
    hideTimer = window.setTimeout(() => {
      if (root) {
        m.mount(root, null);
        root.remove();
        root = null;
      }
      current = null;
    }, 150);
  };

  const show = (anchor: HTMLAnchorElement, user: User) => {
    window.clearTimeout(hideTimer);
    if (!root) {
      root = document.createElement('div');
      root.className = 'AlpineHoverCard';
      root.addEventListener('mouseenter', () => window.clearTimeout(hideTimer));
      root.addEventListener('mouseleave', hide);
      document.body.appendChild(root);
    }

    const rect = anchor.getBoundingClientRect();
    const left = Math.min(window.scrollX + rect.left, window.scrollX + document.documentElement.clientWidth - 330);
    root.style.left = `${Math.max(8, left)}px`;
    root.style.top = `${window.scrollY + rect.bottom + 8}px`;

    m.mount(root, { view: () => m(UserCard, { user, className: 'UserCard--popover AlpineHoverCard-card', controlsButtonClassName: 'Button Button--icon Button--flat' }) });
  };

  document.addEventListener('mouseover', (event) => {
    const anchor = (event.target as HTMLElement).closest?.('a[href*="/u/"]') as HTMLAnchorElement | null;
    if (!anchor || anchor.closest('.AlpineHoverCard, .UserCard, .AlpineNav, .AlpineFooter')) return;

    // Only this forum's own profile links (not reddit.com/u/...).
    const target = new URL(anchor.href, location.href);
    const base = app.forum.attribute<string>('basePath') || '';
    if (target.origin !== location.origin || !target.pathname.startsWith(base + '/u/')) return;
    const match = target.pathname.slice(base.length).match(/^\/u\/([^/?#]+)\/?$/);
    if (!match) return;

    const slug = decodeURIComponent(match[1]);
    if (current === slug && root) {
      window.clearTimeout(hideTimer);
      return;
    }

    window.clearTimeout(timer);
    timer = window.setTimeout(async () => {
      current = slug;
      const cached = app.store.all<User>('users').find((u) => u.slug() === slug && u.joinTime() !== undefined);
      const user = cached || (await app.store.find<User>('users', slug, { bySlug: true }, { errorHandler: () => {} }).catch(() => null));
      if (user && current === slug && anchor.matches(':hover')) show(anchor, user);
    }, 450);

    anchor.addEventListener('mouseleave', hide, { once: true });
  });

  // Close on navigation and clicks: A clicked link is removed with the old
  // page, so its mouseleave never comes.
  window.addEventListener('popstate', hide);
  document.addEventListener('mousedown', (event) => {
    if (!(event.target as HTMLElement).closest?.('.AlpineHoverCard')) hide();
  });
}

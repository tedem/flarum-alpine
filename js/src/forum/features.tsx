import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import Component from 'flarum/common/Component';
import Icon from 'flarum/common/components/Icon';
import Link from 'flarum/common/components/Link';
import Avatar from 'flarum/common/components/Avatar';
import CommentPost from 'flarum/forum/components/CommentPost';
import DiscussionPage from 'flarum/forum/components/DiscussionPage';
import DiscussionHero from 'flarum/forum/components/DiscussionHero';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import UserCard from 'flarum/forum/components/UserCard';
import Button from 'flarum/common/components/Button';
import DiscussionControls from 'flarum/forum/utils/DiscussionControls';
import IndexPage from 'flarum/forum/components/IndexPage';
import humanTime from 'flarum/common/helpers/humanTime';
import { truncate } from 'flarum/common/utils/string';
import { alpine, canStart, startDiscussion, t, tp, pattern } from './alpine';

/** Whether a feature switch is on (Pro features only appear on Pro). */
export const has = (feature: string) => (alpine()?.features || []).includes(feature);

// --- Code blocks: language label and a copy button. ------------------------
// The button goes inside the <pre> (not a wrapper) because Mithril owns the
// post's HTML and replaces the <pre> as a whole when the post changes.
function enhanceCode(root: HTMLElement) {
  root.querySelectorAll<HTMLPreElement>('.Post-body pre').forEach((pre) => {
    if (pre.querySelector(':scope > .AlpineCode-tools')) return;

    const code = pre.querySelector('code');
    const lang = (code?.className.match(/(?:language|lang)-([\w+#-]+)/) || [])[1];

    const tools = document.createElement('div');
    tools.className = 'AlpineCode-tools';

    if (lang) {
      const label = document.createElement('span');
      label.className = 'AlpineCode-lang';
      label.textContent = lang;
      tools.append(label);
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'AlpineCode-copy';
    const copyLabel = String(t('code.copy'));
    button.setAttribute('aria-label', copyLabel);
    button.innerHTML = '<i class="far fa-copy" aria-hidden="true"></i><span></span>';
    button.querySelector('span')!.textContent = copyLabel;

    button.addEventListener('click', () => {
      const text = (code || pre).textContent || '';
      navigator.clipboard?.writeText(code ? text : text.replace(tools.textContent || '', '')).then(() => {
        button.classList.add('is-copied');
        button.querySelector('span')!.textContent = String(t('code.copied'));
        button.querySelector('i')!.className = 'fas fa-check';
        setTimeout(() => {
          button.classList.remove('is-copied');
          button.querySelector('span')!.textContent = copyLabel;
          button.querySelector('i')!.className = 'far fa-copy';
        }, 1800);
      });
    });

    tools.append(button);
    pre.classList.add('AlpineCode');
    pre.prepend(tools);
  });
}

// --- Image viewer. ----------------------------------------------------------
function openLightbox(img: HTMLImageElement) {
  const overlay = document.createElement('div');
  overlay.className = 'AlpineLightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');

  const big = document.createElement('img');
  big.src = img.currentSrc || img.src;
  big.alt = img.alt || '';

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'AlpineLightbox-close';
  close.setAttribute('aria-label', String(t('lightbox.close')));
  close.innerHTML = '<i class="fas fa-xmark" aria-hidden="true"></i>';

  const done = () => {
    overlay.classList.add('is-closing');
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('alpine-noscroll');
    setTimeout(() => overlay.remove(), 150);
  };
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && done();

  overlay.addEventListener('click', done);
  document.addEventListener('keydown', onKey);
  overlay.append(big, close);
  document.body.append(overlay);
  document.documentElement.classList.add('alpine-noscroll');
  close.focus();
}

function lightbox() {
  document.body.classList.add('alpine-lightbox');
  document.addEventListener('click', (e) => {
    const img = (e.target as HTMLElement).closest?.('.Post-body img') as HTMLImageElement | null;
    if (!img || img.closest('a') || img.classList.contains('emoji') || img.naturalWidth < 80) return;
    e.preventDefault();
    openLightbox(img);
  });
}

// --- Share buttons on the discussion page. ---------------------------------
const NETWORKS: [string, string, string, (url: string, title: string) => string][] = [
  ['x', 'X', 'fab fa-x-twitter', (u, s) => `https://twitter.com/intent/tweet?url=${u}&text=${s}`],
  ['facebook', 'Facebook', 'fab fa-facebook-f', (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`],
  ['linkedin', 'LinkedIn', 'fab fa-linkedin-in', (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
  ['reddit', 'Reddit', 'fab fa-reddit-alien', (u, s) => `https://www.reddit.com/submit?url=${u}&title=${s}`],
  ['whatsapp', 'WhatsApp', 'fab fa-whatsapp', (u, s) => `https://wa.me/?text=${s}%20${u}`],
  ['telegram', 'Telegram', 'fab fa-telegram', (u, s) => `https://t.me/share/url?url=${u}&text=${s}`],
];

class ShareButtons extends Component<{ discussion: any }> {
  copied = false;

  view() {
    const d = this.attrs.discussion;
    const url = new URL(app.route.discussion(d), window.location.origin).href;
    const u = encodeURIComponent(url);
    const s = encodeURIComponent(d.title());

    return (
      <div className="AlpineShare">
        <h4 className="AlpineShare-title">{t('share.title')}</h4>
        <div className="AlpineShare-buttons">
          {NETWORKS.map(([key, name, iconName, link]) => (
            <a className={`AlpineShare-button AlpineShare-button--${key}`} href={link(u, s)} target="_blank" rel="noopener noreferrer" title={name} aria-label={name}>
              <Icon name={iconName} />
            </a>
          ))}
          <button
            type="button"
            className={'AlpineShare-button AlpineShare-button--copy' + (this.copied ? ' is-copied' : '')}
            title={String(t('share.copy'))}
            aria-label={String(t('share.copy'))}
            onclick={() => {
              if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
                navigator.share({ title: d.title(), url }).catch(() => {});
                return;
              }
              navigator.clipboard?.writeText(url).then(() => {
                this.copied = true;
                m.redraw();
                setTimeout(() => {
                  this.copied = false;
                  m.redraw();
                }, 1800);
              });
            }}
          >
            <Icon name={this.copied ? 'fas fa-check' : 'fas fa-link'} />
          </button>
        </div>
      </div>
    );
  }
}

// --- Mobile tab bar. ----------------------------------------------------------
class MobileTabBar extends Component {
  view() {
    const user = app.session.user;
    const route = app.current.get('routeName');
    const unread = user ? user.unreadNotificationCount() || 0 : 0;
    const hasTags = !!app.routes.tags;

    const tab = (key: string, href: string, iconName: string, label: any, active: boolean, extra?: any) => (
      <Link className={'AlpineTabBar-item' + (active ? ' active' : '')} href={href} aria-current={active ? 'page' : undefined}>
        <span className="AlpineTabBar-icon">
          <Icon name={iconName} />
          {extra}
        </span>
        <span className="AlpineTabBar-label">{label}</span>
      </Link>
    );

    return (
      <nav className="AlpineTabBar" aria-label={String(t('tabbar.label'))}>
        {tab('home', app.route('index'), 'fas fa-house', t('tabbar.home'), route === 'index')}
        {hasTags ? tab('tags', app.route('tags'), 'fas fa-tags', t('tabbar.tags'), route === 'tags' || route === 'tag') : null}
        <button
          type="button"
          className="AlpineTabBar-item AlpineTabBar-compose"
          aria-label={String(t('tabbar.new'))}
          disabled={!canStart()}
          onclick={startDiscussion}
        >
          <span className="AlpineTabBar-icon">
            <Icon name="fas fa-plus" />
          </span>
        </button>
        {user
          ? tab(
              'notifications',
              app.route('notifications'),
              'fas fa-bell',
              t('tabbar.notifications'),
              route === 'notifications',
              unread ? <span className="AlpineTabBar-badge">{unread > 9 ? '9+' : unread}</span> : null
            )
          : null}
        {user ? (
          <Link className={'AlpineTabBar-item' + (route === 'user' ? ' active' : '')} href={app.route.user(user)}>
            <span className="AlpineTabBar-icon">
              <Avatar user={user} />
            </span>
            <span className="AlpineTabBar-label">{t('tabbar.profile')}</span>
          </Link>
        ) : (
          <button type="button" className="AlpineTabBar-item" onclick={() => IndexSidebar.prototype.newDiscussionAction.call({}).catch(() => {}) /* opens the log in modal for guests */}>
            <span className="AlpineTabBar-icon">
              <Icon name="fas fa-right-to-bracket" />
            </span>
            <span className="AlpineTabBar-label">{t('tabbar.login')}</span>
          </button>
        )}
      </nav>
    );
  }
}

/** Reading time of the opening post, from the posts already loaded. */
function readingMinutes(discussion: any): number {
  const first = app.store.all<any>('posts').find((p) => p.discussion() === discussion && p.number() === 1);
  const text = first && first.contentType() === 'comment' ? first.contentPlain() || '' : '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return words ? Math.max(1, Math.round(words / 200)) : 0;
}

// --- Recent replies: the latest comments across the forum, under the list.
// Kept between page visits for a minute, so going back and forth does not
// refetch every time.
let recentCache: { at: number; posts: any[] } | null = null;

class RecentReplies extends Component {
  posts: any[] | null = null;
  timer?: number;

  oninit(vnode: any) {
    super.oninit(vnode);

    if (recentCache && Date.now() - recentCache.at < 60_000) {
      this.posts = recentCache.posts;
    } else {
      this.load();
    }
  }

  oncreate(vnode: any) {
    super.oncreate(vnode);
    // "Live": refresh every minute while the page is open and visible.
    this.timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') this.load();
    }, 60_000);
  }

  onremove(vnode: any) {
    super.onremove(vnode);
    window.clearInterval(this.timer);
  }

  load() {
    app.store
      .find<any[]>('posts', {
        filter: { type: 'comment' },
        sort: '-createdAt',
        page: { limit: 6 },
        include: 'user,discussion',
      })
      .then((posts: any) => {
        this.posts = (posts || []).filter((post: any) => post.discussion() && post.isHidden && !post.isHidden());
        recentCache = { at: Date.now(), posts: this.posts! };
        m.redraw();
      })
      .catch(() => {
        this.posts = [];
        m.redraw();
      });
  }

  view() {
    if (this.posts && !this.posts.length) return null;

    return (
      <section className="AlpineRecent" aria-labelledby="alpine-recent-title">
        <header className="AlpineRecent-header">
          <h2 id="alpine-recent-title" className="AlpineRecent-title">
            <Icon name="fas fa-bolt" />
            {t('recent.title')}
          </h2>
          <span className="AlpineRecent-live">
            <span className="AlpineRecent-dot" />
            {t('recent.live')}
          </span>
        </header>

        {this.posts ? (
          <ol className="AlpineRecent-list">
            {this.posts.map((post: any) => {
              const user = post.user();
              const discussion = post.discussion();
              const text = truncate((post.contentPlain() || '').trim(), 140);

              return (
                <li className="AlpineRecent-item">
                  <Link className="AlpineRecent-link" href={app.route.post(post)}>
                    <Avatar user={user || null} className="AlpineRecent-avatar" />
                    <span className="AlpineRecent-body">
                      <span className="AlpineRecent-meta">
                        <strong>{user ? user.displayName() : t('recent.deleted')}</strong>
                        <span>{post.number() === 1 ? t('recent.started') : t('recent.replied')}</span>
                        <span className="AlpineRecent-discussion">{discussion.title()}</span>
                      </span>
                      {text ? <span className="AlpineRecent-text">{text}</span> : null}
                    </span>
                    <span className="AlpineRecent-time">{humanTime(post.createdAt())}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <ol className="AlpineRecent-list is-loading" aria-busy="true">
            {[0, 1, 2].map(() => (
              <li className="AlpineRecent-item AlpineRecent-skeleton">
                <span />
                <span />
              </li>
            ))}
          </ol>
        )}
      </section>
    );
  }
}

export default function features() {
  // Below the discussion list on the home and tag pages (not on searches).
  extend(IndexPage.prototype, 'contentItems', function (this: any, items: any) {
    if (!has('recent_replies') || (app.search as any)?.params?.().q) return;
    items.add('alpineRecent', <RecentReplies />, 10);
  });

  // Profile header: a pattern in the member's color, plus their counts.
  const isHero = (card: any) => String(card.attrs.className || '').includes('UserHero');

  extend(UserCard.prototype, 'view', function (this: any, vnode: any) {
    if (!isHero(this) || !vnode?.children) return;
    vnode.attrs.className = (vnode.attrs.className || '') + ' AlpineUserHero';
    vnode.children.unshift(pattern());
  });

  extend(UserCard.prototype, 'infoItems', function (this: any, items: any) {
    if (!isHero(this)) return;
    const user = this.attrs.user;
    const stat = (name: string, value: number, key: string) => (
      <span className="AlpineUserHero-stat">
        <Icon name={name} />
        <strong>{value ?? 0}</strong>
        <span>{t(key)}</span>
      </span>
    );
    if (user.commentCount() !== undefined) items.add('alpinePosts', stat('far fa-comment', user.commentCount(), 'user.posts'), -10);
    if (user.discussionCount() !== undefined) items.add('alpineDiscussions', stat('far fa-comments', user.discussionCount(), 'user.discussions'), -20);
  });

  extend(CommentPost.prototype, ['oncreate', 'onupdate'], function (this: any) {
    if (has('code_tools') && this.element) enhanceCode(this.element);
  });

  // On phones the sidebar sits above the posts, where the share row is in the
  // way; there it moves into the discussion's menu (native share sheet).
  extend(DiscussionControls, 'userControls', function (items: any, discussion: any) {
    if (!has('share')) return;
    items.add(
      'alpineShareMenu',
      <Button
        icon="fas fa-share-nodes"
        className="AlpineShare-menuItem"
        onclick={() => {
          const url = new URL(app.route.discussion(discussion), window.location.origin).href;
          if (navigator.share) {
            navigator.share({ title: discussion.title(), url }).catch(() => {});
          } else {
            navigator.clipboard?.writeText(url).then(() => app.alerts.show({ type: 'success' }, t('share.copied')));
          }
        }}
      >
        {t('share.title')}
      </Button>,
      -100
    );
  });

  extend(DiscussionPage.prototype, 'sidebarItems', function (this: any, items: any) {
    const d = this.discussion;
    if (has('share') && d) items.add('alpineShare', <ShareButtons discussion={d} />, -110);
  });

  extend(DiscussionHero.prototype, 'items', function (this: any, items: any) {
    const minutes = readingMinutes(this.attrs.discussion);
    if (!minutes) return;
    const meta = items.has('alpineMeta') ? items.get('alpineMeta') : null;
    if (meta && Array.isArray(meta.children)) {
      meta.children.push(
        <span className="AlpineDiscussionMeta-item">
          <Icon name="far fa-clock" />
          <span>{tp('discussion.reading_time', { count: minutes })}</span>
        </span>
      );
    }
  });

  extend(app, 'mount', () => {
    if (has('lightbox')) lightbox();

    if (has('mobile_tabbar')) {
      const el = document.createElement('div');
      el.id = 'alpine-tabbar';
      document.body.append(el);
      document.body.classList.add('alpine-has-tabbar');
      m.mount(el, MobileTabBar);
    }
  });
}

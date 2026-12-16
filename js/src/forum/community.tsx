import app from 'flarum/forum/app';
import Stream from 'flarum/common/utils/Stream';
import { extend, override } from 'flarum/common/extend';
import Component from 'flarum/common/Component';
import Modal from 'flarum/common/components/Modal';
import Icon from 'flarum/common/components/Icon';
import Link from 'flarum/common/components/Link';
import Button from 'flarum/common/components/Button';
import Dropdown from 'flarum/common/components/Dropdown';
import humanTime from 'flarum/common/helpers/humanTime';
import DiscussionPage from 'flarum/forum/components/DiscussionPage';
import CommentPost from 'flarum/forum/components/CommentPost';
import UserCard from 'flarum/forum/components/UserCard';
import { canStart, formatNumber, startDiscussion, t, tp } from './alpine';
import { has } from './features';

/** The color of a discussion's first primary tag, if any. */
function tagColor(discussion: any): string | null {
  const tags = (discussion.tags && discussion.tags()) || [];
  const primary = tags.find((tag: any) => tag && tag.position && tag.position() !== null && !tag.isChild()) || tags[0];
  return (primary && primary.color()) || null;
}

// ============================================================================
// Related discussions (like fof/similar-discussions): under the last post.
// ============================================================================
class RelatedDiscussions extends Component<{ discussion: any }> {
  items: any[] | null = null;

  oninit(vnode: any) {
    super.oninit(vnode);

    const discussion = this.attrs.discussion;
    const tags = (discussion.tags && discussion.tags()) || [];
    const tag = tags.find((tg: any) => tg && !tg.isChild()) || tags[0];

    // The tags include and filter only exist while flarum/tags is on.
    const params: any = { sort: '-lastPostedAt', page: { limit: 7 } };
    if ('flarum-tags' in flarum.extensions) params.include = 'tags';
    if (tag) params.filter = { tag: tag.slug() };

    app.store
      .find<any[]>('discussions', params, { errorHandler: () => {} } as any)
      .then((list: any) => {
        this.items = (list || []).filter((d: any) => d !== discussion).slice(0, 4);
        m.redraw();
      })
      .catch(() => {
        this.items = [];
        m.redraw();
      });
  }

  view() {
    if (!this.items || !this.items.length) return null;

    return (
      <section className="AlpineRelated" aria-labelledby="alpine-related-title">
        <h2 id="alpine-related-title" className="AlpineRelated-title">
          <Icon name="fas fa-layer-group" />
          {t('related.title')}
        </h2>
        <ul className="AlpineRelated-list">
          {this.items.map((d: any) => {
            const color = tagColor(d);
            return (
              <li>
                <Link className="AlpineRelated-item" href={app.route.discussion(d)} style={color ? { '--tag-color': color } : undefined}>
                  <span className="AlpineRelated-name">{d.title()}</span>
                  <span className="AlpineRelated-meta">
                    <span>
                      <Icon name="far fa-comment" /> {tp('related.replies', { count: d.replyCount() || 0, formatted: formatNumber(d.replyCount() || 0) })}
                    </span>
                    {d.lastPostedAt() ? <span>{humanTime(d.lastPostedAt())}</span> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }
}

// ============================================================================
// Drafts (like fof/drafts): the composer keeps what you wrote, per discussion,
// in this browser, for a week.
// ============================================================================
const DRAFT_TTL = 7 * 24 * 3600 * 1000;

function draftKey(body: any): string | null {
  if (body.attrs.post) return null; // editing an existing post
  const user = app.session.user;
  if (!user) return null;
  const discussion = body.attrs.discussion;
  return `alpine-draft:${user.id()}:${discussion ? 'd' + discussion.id() : 'new'}`;
}

function readDraft(key: string): { text: string; title?: string; at: number } | null {
  try {
    const draft = JSON.parse(localStorage.getItem(key) || 'null');
    if (!draft || Date.now() - draft.at > DRAFT_TTL) return null;
    return draft;
  } catch (e) {
    return null;
  }
}

function setupDrafts() {
  extend('flarum/forum/components/ComposerBody', 'oninit', function (this: any) {
    if (!has('drafts')) return;
    const key = draftKey(this);
    if (!key) return;
    this.alpineDraftKey = key;
    const composer = this.composer;
    composer.alpineDraftKey = key;

    const fields = composer.fields;
    // A new discussion's title stream is made after this hook; make it now so
    // the draft can restore and follow it (DiscussionComposer keeps it).
    if (key.endsWith(':new') && !fields.title) fields.title = Stream('');
    const draft = readDraft(key);

    if (draft && !fields.content()) {
      fields.content(draft.text);
      if (draft.title && fields.title && !fields.title()) fields.title(draft.title);

      const alert = app.alerts.show(
        {
          type: 'success',
          controls: [
            <Button
              className="Button Button--link"
              onclick={() => {
                localStorage.removeItem(key);
                // The editor keeps its own copy of the text: empty it too.
                const editor = composer.editor;
                if (editor?.el) editor.insertBetween(0, editor.el.value.length, '');
                fields.content('');
                if (fields.title) fields.title('');
                app.alerts.dismiss(alert);
              }}
            >
              {t('drafts.discard')}
            </Button>,
          ],
        },
        t('drafts.restored')
      );
      // The alert belongs to this composer: it goes when the composer closes.
      composer.alpineDraftAlert = alert;
    }

    let timer: number | undefined;
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // The composer was closed (posted or discarded) in the meantime.
        if (composer.alpineDraftKey !== key) return;
        const text = (fields.content() || '').trim();
        const title = fields.title ? (fields.title() || '').trim() : '';
        if (!text && !title) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify({ text: fields.content(), title, at: Date.now() }));
      }, 400);
    };

    fields.content.map(save);
    if (fields.title) fields.title.map(save);
  });

  // The composer is cleared when a post is saved or the member discards it,
  // never when saving fails, so a failed post keeps its draft.
  extend('flarum/forum/states/ComposerState', 'clear', function (this: any) {
    if (this.alpineDraftAlert) app.alerts.dismiss(this.alpineDraftAlert);
    this.alpineDraftAlert = undefined;
    if (!this.alpineDraftKey) return;
    localStorage.removeItem(this.alpineDraftKey);
    this.alpineDraftKey = undefined;
  });
}

// ============================================================================
// Spoilers and callouts (like the spoiler and formatting extensions): an
// "Insert" menu in the editor toolbar. The tags are parsed on the server.
// ============================================================================
const BLOCKS: [string, string][] = [
  ['spoiler', 'fas fa-eye-slash'],
  ['note', 'fas fa-circle-info'],
  ['tip', 'fas fa-lightbulb'],
  ['warning', 'fas fa-triangle-exclamation'],
];

function setupBlocks() {
  // Labels drawn by CSS (the rendered HTML is the same in every language).
  const root = document.documentElement.style;
  BLOCKS.forEach(([name]) => root.setProperty(`--alpine-label-${name}`, JSON.stringify(String(t(`blocks.${name}`)))));

  extend('flarum/common/components/TextEditor', 'toolbarItems', function (this: any, items: any) {
    const editor = () => this.attrs.composer?.editor;

    items.add(
      'alpineBlocks',
      <Dropdown
        className="AlpineBlocks"
        buttonClassName="Button Button--icon Button--link"
        icon="fas fa-square-plus"
        label={t('blocks.button')}
        accessibleToggleLabel={String(t('blocks.button'))}
        menuClassName="AlpineBlocks-menu"
        onshow={() => {
          // The toolbar scrolls sideways and would clip the menu: pin it
          // just above the button instead.
          requestAnimationFrame(() => {
            const toggle = document.querySelector<HTMLElement>('.AlpineBlocks .Dropdown-toggle');
            const menu = document.querySelector<HTMLElement>('.AlpineBlocks-menu');
            if (!toggle || !menu) return;
            const rect = toggle.getBoundingClientRect();
            menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - menu.offsetWidth - 8))}px`;
            menu.style.bottom = `${window.innerHeight - rect.top + 6}px`;
          });
        }}
      >
        {BLOCKS.map(([name, iconName]) => (
          <Button
            icon={iconName}
            onclick={() => {
              const ed = editor();
              if (!ed) return;
              const [start, end] = ed.getSelectionRange();
              const value: string = ed.el?.value ?? '';
              const selected = value.slice(start, end) || String(t('blocks.placeholder'));
              ed.insertBetween(start, end, `[${name}]${selected}[/${name}]`);
              ed.focus();
            }}
          >
            {t(`blocks.${name}`)}
          </Button>
        ))}
      </Dropdown>,
      50
    );
  });
}

// ============================================================================
// Keyboard shortcuts (like the keyboard shortcuts extensions). "?" lists them.
// ============================================================================
const SHORTCUTS: [string, string][] = [
  ['/', 'search'],
  ['n', 'new'],
  ['j / k', 'move'],
  ['g h', 'home'],
  ['g t', 'tags'],
  ['?', 'help'],
];

class ShortcutsModal extends Modal {
  className() {
    return 'AlpineShortcutsModal Modal--small';
  }

  title() {
    return t('shortcuts.title');
  }

  content() {
    return (
      <div className="Modal-body">
        <ul className="AlpineShortcuts">
          {SHORTCUTS.map(([keys, name]) => (
            <li>
              <span>{t(`shortcuts.${name}`)}</span>
              <span className="AlpineShortcuts-keys">
                {keys.split(' ').map((k) => (k === '/' && keys.includes(' / ') ? <span className="AlpineShortcuts-or">/</span> : <kbd>{k}</kbd>))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
}

function setupShortcuts() {
  let pendingG = 0;
  let cursor = -1;

  const typing = (target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  };

  const moveIn = (step: number) => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>('.DiscussionList .DiscussionListItem'));
    if (!rows.length) return;
    rows.forEach((row) => row.classList.remove('is-kbdFocus'));
    cursor = Math.max(0, Math.min(rows.length - 1, cursor + step));
    const row = rows[cursor];
    row.classList.add('is-kbdFocus');
    row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    row.querySelector<HTMLElement>('.DiscussionListItem-main')?.focus({ preventScroll: true });
  };

  document.addEventListener('keydown', (e) => {
    if (!has('shortcuts') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
    if (document.querySelector('.ModalManager .Modal, .AlpineLightbox')) return;

    const key = e.key;

    if (pendingG && Date.now() - pendingG < 1200) {
      pendingG = 0;
      if (key === 'h') return (e.preventDefault(), m.route.set(app.route('index')));
      if (key === 't' && app.routes.tags) return (e.preventDefault(), m.route.set(app.route('tags')));
    }

    switch (key) {
      case 'g':
        pendingG = Date.now();
        break;
      case '/': {
        const search = document.querySelector<HTMLElement>('#header .Search-input input, #header .item-search button, #header .Search button');
        if (search) {
          e.preventDefault();
          search instanceof HTMLInputElement ? search.focus() : search.click();
        }
        break;
      }
      case 'n':
        if (canStart()) {
          e.preventDefault();
          startDiscussion();
        }
        break;
      case 'j':
        moveIn(1);
        break;
      case 'k':
        moveIn(-1);
        break;
      case '?':
        e.preventDefault();
        app.modal.show(ShortcutsModal);
        break;
    }
  });

  // The cursor starts over on every page.
  document.addEventListener('click', () => (cursor = -1));
  window.addEventListener('popstate', () => (cursor = -1));
  extend('flarum/forum/components/DiscussionList', 'oncreate', () => (cursor = -1));
}

// ============================================================================
// Levels (like level ranks and gamification extensions), Pro. Points: every
// post, plus every discussion started.
// ============================================================================
const LEVELS = [0, 10, 25, 50, 100, 200, 350, 600, 1000, 1500];

export function levelOf(user: any) {
  const points = (user.commentCount?.() || 0) + (user.discussionCount?.() || 0);
  let level = 1;
  LEVELS.forEach((min, i) => {
    if (points >= min) level = i + 1;
  });
  const floor = LEVELS[level - 1];
  const next = LEVELS[level] ?? null;
  const progress = next === null ? 1 : (points - floor) / (next - floor);
  return { level, points, next, progress };
}

export function LevelPill(user: any, withName = true) {
  const { level } = levelOf(user);
  return (
    <span className={`AlpineLevel AlpineLevel--${level}`} title={String(t(`levels.names.${level}`))}>
      <Icon name="fas fa-star" />
      {tp('levels.short', { level })}
      {withName ? <span className="AlpineLevel-name">{t(`levels.names.${level}`)}</span> : null}
    </span>
  );
}

function setupLevels() {
  extend(CommentPost.prototype, 'headerItems', function (this: any, items: any) {
    const user = this.attrs.post.user();
    if (!has('levels') || !user || user.commentCount() === undefined) return;
    items.add('alpineLevel', LevelPill(user, false), 85);
  });

  extend(UserCard.prototype, 'infoItems', function (this: any, items: any) {
    if (!has('levels') || !String(this.attrs.className || '').includes('UserHero')) return;
    const user = this.attrs.user;
    if (user.commentCount() === undefined) return;
    const { points, next, progress } = levelOf(user);

    items.add(
      'alpineLevel',
      <span className="AlpineLevelCard">
        {LevelPill(user)}
        <span className="AlpineLevelCard-bar" aria-hidden="true">
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </span>
        <span className="AlpineLevelCard-text">
          {next === null ? t('levels.max') : tp('levels.progress', { points: formatNumber(points), next: formatNumber(next) })}
        </span>
      </span>,
      -30
    );
  });
}

// ============================================================================
// Table of contents (like the TOC extensions), Pro: the opening post's
// headings, in the discussion sidebar.
// ============================================================================
function firstPostOf(discussion: any) {
  return app.store.all<any>('posts').find((p: any) => p.discussion() === discussion && p.number() === 1);
}

function headingsOf(post: any): { level: number; text: string }[] {
  const html = post?.contentHtml?.() || '';
  if (!/<h[1-4]/i.test(html)) return [];
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return Array.from(doc.querySelectorAll('h1, h2, h3, h4')).map((h) => ({ level: Number(h.tagName[1]), text: (h.textContent || '').trim() }));
}

function setupToc() {
  extend(DiscussionPage.prototype, 'sidebarItems', function (this: any, items: any) {
    if (!has('toc') || !this.discussion) return;
    const headings = headingsOf(firstPostOf(this.discussion));
    if (headings.length < 2) return;
    const top = Math.min(...headings.map((h) => h.level));

    items.add(
      'alpineToc',
      <nav className="AlpineToc" aria-label={String(t('toc.title'))}>
        <h3 className="AlpineToc-title">{t('toc.title')}</h3>
        <ol>
          {headings.map((h, i) => (
            <li className={`AlpineToc-item AlpineToc-item--${h.level - top}`}>
              <a
                href="#"
                onclick={(e: MouseEvent) => {
                  e.preventDefault();
                  const go = () => {
                    const body = document.querySelector('.PostStream-item[data-number="1"] .Post-body');
                    const target = body?.querySelectorAll('h1, h2, h3, h4')[i] as HTMLElement | undefined;
                    if (!target) return false;
                    const y = target.getBoundingClientRect().top + window.scrollY - 90;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                    return true;
                  };
                  if (!go()) this.stream.goToNumber(1).then(() => setTimeout(go, 50));
                }}
              >
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>,
      -105
    );
  });
}

// ============================================================================
// Composer room: core pads the page content by the open composer's height so
// nothing hides behind it. That padding sat between the content and the
// footer, pushing the footer down; it goes under the footer instead.
// ============================================================================
function setupComposerRoom() {
  override('flarum/forum/components/Composer', 'updateBodyPadding', function (this: any, original: () => void) {
    original();
    const content = document.getElementById('content');
    if (!content || !document.querySelector('.AlpineFooter')) return;
    const room = content.style.paddingBottom || '0px';
    content.style.paddingBottom = '';
    document.documentElement.style.setProperty('--alpine-composer-room', room);
  });
}

export default function community() {
  extend('flarum/forum/components/PostStream', 'endItems', function (this: any, items: any) {
    if (has('related')) items.add('alpineRelated', <RelatedDiscussions key={'related-' + this.discussion.id()} discussion={this.discussion} />, -10);
  });

  setupComposerRoom();
  setupDrafts();
  setupBlocks();
  setupShortcuts();
  setupLevels();
  setupToc();
}

import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import Component from 'flarum/common/Component';
import Icon from 'flarum/common/components/Icon';
import Link from 'flarum/common/components/Link';
import Badge from 'flarum/common/components/Badge';
import Button from 'flarum/common/components/Button';
import LinkButton from 'flarum/common/components/LinkButton';
import Avatar from 'flarum/common/components/Avatar';
import username from 'flarum/common/helpers/username';
import humanTime from 'flarum/common/helpers/humanTime';
import { truncate } from 'flarum/common/utils/string';
import Discussion from 'flarum/common/models/Discussion';
import CommentPost from 'flarum/forum/components/CommentPost';
import DiscussionPage from 'flarum/forum/components/DiscussionPage';
import DiscussionHero from 'flarum/forum/components/DiscussionHero';
import DiscussionListItem from 'flarum/forum/components/DiscussionListItem';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import MembersPage from './components/MembersPage';
import { has } from './features';
import { formatNumber, t, tp } from './alpine';

const api = (path: string) => `${app.forum.attribute('apiUrl')}/alpine/${path}`;

export const REACTIONS: [string, string][] = [
  ['like', '👍'],
  ['love', '❤️'],
  ['haha', '😂'],
  ['wow', '😮'],
  ['sad', '😢'],
  ['party', '🎉'],
];
const EMOJI = Object.fromEntries(REACTIONS);

// Posts only redraw when their data changes (core's subtree retainer). Menu
// state lives outside the post data, so bump this to redraw them.
let uiTick = 0;
const redrawPosts = () => {
  uiTick++;
  m.redraw();
};

// --- Best answer. ------------------------------------------------------------
const bestId = (d: any) => d?.attribute?.('alpineBestAnswerPostId') || null;

function setBestAnswer(discussion: any, postId: string | null) {
  return app
    .request<{ postId: number | null }>({ method: 'POST', url: api(`discussions/${discussion.id()}/best-answer`), body: { postId } })
    .then((res) => {
      discussion.pushAttributes({ alpineBestAnswerPostId: res.postId });
      redrawPosts();
    })
    .catch(() => {});
}

/** The chosen answer, shown under the opening post. */
class BestAnswerBox extends Component<{ discussion: any }> {
  loading: string | null = null;

  view() {
    const id = bestId(this.attrs.discussion);
    const post = id ? app.store.getById<any>('posts', String(id)) : null;

    // Load each chosen answer once, also when the choice changes later.
    if (id && !post && this.loading !== String(id)) {
      this.loading = String(id);
      app.store.find('posts', String(id)).then(() => redrawPosts(), () => {});
    }

    if (!post) return null;

    const user = post.user();

    return (
      <aside className="AlpineBestAnswer" aria-label={String(t('best_answer.title'))}>
        <header className="AlpineBestAnswer-header">
          <span className="AlpineBestAnswer-badge">
            <Icon name="fas fa-check" />
            {t('best_answer.title')}
          </span>
          {user ? (
            <span className="AlpineBestAnswer-author">
              <Avatar user={user} />
              {username(user)}
              <span className="AlpineBestAnswer-time">{humanTime(post.createdAt())}</span>
            </span>
          ) : null}
        </header>
        <p className="AlpineBestAnswer-text">{truncate(post.contentPlain() || '', 320)}</p>
        <Link className="AlpineBestAnswer-jump" href={app.route.post(post)}>
          {t('best_answer.jump')}
          <Icon name="fas fa-arrow-down" />
        </Link>
      </aside>
    );
  }
}

// --- Reactions. ----------------------------------------------------------------
interface WhoGroup {
  reaction: string;
  users: { displayName: string; slug: string }[];
}

class ReactionBar extends Component<{ post: any }> {
  picker = false;
  who: WhoGroup[] | null = null;
  whoOpen = false;
  busy = false;

  oncreate(vnode: any) {
    super.oncreate(vnode);
    this.outside = (e: MouseEvent) => {
      if (!this.element.contains(e.target as Node) && (this.picker || this.whoOpen)) {
        this.picker = this.whoOpen = false;
        redrawPosts();
      }
    };
    document.addEventListener('click', this.outside);
  }

  onremove(vnode: any) {
    super.onremove(vnode);
    document.removeEventListener('click', this.outside);
  }

  outside!: (e: MouseEvent) => void;

  react(type: string) {
    const post = this.attrs.post;
    if (this.busy) return;
    if (!app.session.user) {
      IndexSidebar.prototype.newDiscussionAction.call({}).catch(() => {});
      return;
    }

    this.busy = true;
    this.picker = false;
    this.who = null;

    // Optimistic update so the click feels instant.
    const before = { ...(post.attribute('alpineReactions') || {}) };
    const mine = post.attribute('alpineMyReaction');
    const next = { ...before };
    if (mine) next[mine] = Math.max(0, (next[mine] || 1) - 1);
    if (mine !== type) next[type] = (next[type] || 0) + 1;
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    post.pushAttributes({ alpineReactions: next, alpineMyReaction: mine === type ? null : type });

    app
      .request<{ reactions: Record<string, number>; mine: string | null }>({ method: 'POST', url: api(`posts/${post.id()}/reactions`), body: { reaction: type } })
      .then((res) => post.pushAttributes({ alpineReactions: Array.isArray(res.reactions) ? {} : res.reactions, alpineMyReaction: res.mine }))
      .catch(() => post.pushAttributes({ alpineReactions: before, alpineMyReaction: mine }))
      .finally(() => {
        this.busy = false;
        redrawPosts();
      });
  }

  toggleWho() {
    this.whoOpen = !this.whoOpen;
    this.picker = false;
    redrawPosts();
    if (this.whoOpen && !this.who) {
      app
        .request<{ groups: WhoGroup[] }>({ method: 'GET', url: api(`posts/${this.attrs.post.id()}/reactions`) })
        .then((res) => {
          this.who = res.groups;
          redrawPosts();
        })
        .catch(() => {
          this.whoOpen = false;
          redrawPosts();
        });
    }
  }

  view() {
    const post = this.attrs.post;
    const raw = post.attribute('alpineReactions');
    const counts: Record<string, number> = raw && !Array.isArray(raw) ? raw : {};
    const mine = post.attribute('alpineMyReaction');
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const canReact = !!app.session.user && post.discussion()?.canReply?.() !== false;

    return (
      <div className="AlpineReactions">
        {REACTIONS.filter(([type]) => counts[type]).map(([type, emoji]) => (
          <button
            type="button"
            className={'AlpineReactions-pill' + (mine === type ? ' is-mine' : '')}
            aria-pressed={mine === type ? 'true' : 'false'}
            title={String(t(`reactions.${type}`))}
            onclick={() => this.react(type)}
          >
            <span className="AlpineReactions-emoji">{emoji}</span>
            <span className="AlpineReactions-count">{formatNumber(counts[type])}</span>
          </button>
        ))}

        {canReact ? (
          <span className="AlpineReactions-add">
            <button
              type="button"
              className="AlpineReactions-addButton"
              aria-label={String(t('reactions.add'))}
              aria-expanded={this.picker ? 'true' : 'false'}
              title={String(t('reactions.add'))}
              onclick={() => {
                this.picker = !this.picker;
                this.whoOpen = false;
                redrawPosts();
              }}
            >
              <Icon name="far fa-face-smile" />
              <Icon name="fas fa-plus" className="AlpineReactions-plus" />
            </button>
            {this.picker ? (
              <span className="AlpineReactions-picker" role="menu">
                {REACTIONS.map(([type, emoji]) => (
                  <button type="button" role="menuitem" className={mine === type ? 'is-mine' : ''} title={String(t(`reactions.${type}`))} onclick={() => this.react(type)}>
                    {emoji}
                  </button>
                ))}
              </span>
            ) : null}
          </span>
        ) : null}

        {total ? (
          <span className="AlpineReactions-whoWrap">
            <button type="button" className="AlpineReactions-who" aria-expanded={this.whoOpen ? 'true' : 'false'} onclick={() => this.toggleWho()}>
              {tp('reactions.people', { count: total })}
            </button>
            {this.whoOpen ? (
              <div className="AlpineReactions-popover">
                {this.who ? (
                  this.who.map((group) => (
                    <div className="AlpineReactions-group">
                      <span className="AlpineReactions-groupEmoji">{EMOJI[group.reaction]}</span>
                      <span className="AlpineReactions-names">
                        {group.users.map((u, i) => [
                          i ? ', ' : '',
                          <Link href={app.route('user', { username: u.slug })}>{u.displayName}</Link>,
                        ])}
                      </span>
                    </div>
                  ))
                ) : (
                  <span className="AlpineReactions-loading">...</span>
                )}
              </div>
            ) : null}
          </span>
        ) : null}
      </div>
    );
  }
}

// --- Views. ---------------------------------------------------------------
function recordView(discussion: any) {
  const key = `alpine-viewed-${discussion.id()}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch (e) {
    // Private mode: Count anyway.
  }
  app.request({ method: 'POST', url: api(`discussions/${discussion.id()}/view`), errorHandler: () => {} }).catch(() => {});
}

export default function pro() {
  extend(CommentPost.prototype, 'oninit', function (this: any) {
    this.subtree?.check(
      () => uiTick,
      () => this.attrs.post.discussion()?.attribute?.('alpineBestAnswerPostId')
    );
  });

  app.routes['alpine.members'] = { path: '/members', component: MembersPage };

  // Solved badge in lists and the discussion header.
  extend(Discussion.prototype, 'badges', function (this: any, badges: any) {
    if (has('best_answer') && bestId(this)) {
      badges.add('alpineSolved', <Badge type="alpineSolved" icon="fas fa-check" label={String(t('best_answer.solved'))} />, 5);
    }
  });

  extend(CommentPost.prototype, 'elementAttrs', function (this: any, attrs: any) {
    const post = this.attrs.post;
    if (has('best_answer') && bestId(post.discussion()) && String(bestId(post.discussion())) === String(post.id())) {
      attrs.className = (attrs.className || '') + ' Post--alpineBest';
    }
  });

  extend(CommentPost.prototype, 'headerItems', function (this: any, items: any) {
    const post = this.attrs.post;
    if (has('best_answer') && String(bestId(post.discussion())) === String(post.id())) {
      items.add(
        'alpineBest',
        <span className="AlpineBestPill">
          <Icon name="fas fa-check" />
          {t('best_answer.title')}
        </span>,
        95
      );
    }
  });

  extend(CommentPost.prototype, 'actionItems', function (this: any, items: any) {
    const post = this.attrs.post;
    const d = post.discussion();
    if (!has('best_answer') || !d || post.number() <= 1 || post.isHidden() || !d.attribute('canAlpineSelectBestAnswer')) return;

    const isBest = String(bestId(d)) === String(post.id());
    items.add(
      'alpineBestAnswer',
      <Button className="Button Button--link AlpineBestAnswer-action" icon={isBest ? 'fas fa-xmark' : 'far fa-circle-check'} onclick={() => setBestAnswer(d, isBest ? null : post.id())}>
        {isBest ? t('best_answer.remove') : t('best_answer.mark')}
      </Button>,
      90
    );
  });

  extend(CommentPost.prototype, 'footerItems', function (this: any, items: any) {
    const post = this.attrs.post;
    if (has('reactions') && !post.isHidden()) items.add('alpineReactions', <ReactionBar post={post} />, 50);
  });

  // The chosen answer, in the opening post's footer (aligned with its text).
  extend(CommentPost.prototype, 'footerItems', function (this: any, items: any) {
    const post = this.attrs.post;
    if (has('best_answer') && post.number() === 1 && bestId(post.discussion())) {
      items.add('alpineBestAnswerBox', <BestAnswerBox discussion={post.discussion()} />, 100);
    }
  });

  // Views: counted on every edition, shown on Pro.
  extend(DiscussionPage.prototype, 'show', function (this: any, _result: unknown, discussion: any) {
    if (discussion) recordView(discussion);
  });

  extend(DiscussionHero.prototype, 'items', function (this: any, items: any) {
    const d = this.attrs.discussion;
    const meta = items.has('alpineMeta') ? items.get('alpineMeta') : null;
    if (has('views') && meta && Array.isArray(meta.children)) {
      meta.children.push(
        <span className="AlpineDiscussionMeta-item">
          <Icon name="far fa-eye" />
          <span>{tp('discussion.views', { count: d.attribute('alpineViewCount') || 0, formatted: formatNumber(d.attribute('alpineViewCount') || 0) })}</span>
        </span>
      );
    }
  });

  extend(DiscussionListItem.prototype, 'statsItems', function (this: any, items: any) {
    const views = this.attrs.discussion.attribute('alpineViewCount');
    if (has('views') && views) {
      items.add(
        'alpineViews',
        <span className="DiscussionListItem-stats-item AlpineListViews" title={String(tp('discussion.views', { count: views, formatted: formatNumber(views) }))}>
          <span className="DiscussionListItem-stats-item-icon">
            <Icon name="far fa-eye" />
          </span>
          {formatNumber(views)}
        </span>,
        60
      );
    }
  });

  // Members link in the sidebar.
  extend(IndexSidebar.prototype, 'navItems', function (items: any) {
    if (has('members_page') && app.forum.attribute('canSearchUsers')) {
      items.add('alpineMembers', <LinkButton href={app.route('alpine.members')} icon="fas fa-users">{t('members.title')}</LinkButton>, 85);
    }
  });
}

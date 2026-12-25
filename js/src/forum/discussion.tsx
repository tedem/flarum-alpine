import app from 'flarum/forum/app';
import { extend, override } from 'flarum/common/extend';
import Link from 'flarum/common/components/Link';
import Icon from 'flarum/common/components/Icon';
import Avatar from 'flarum/common/components/Avatar';
import humanTime from 'flarum/common/helpers/humanTime';
import username from 'flarum/common/helpers/username';
import { truncate } from 'flarum/common/utils/string';
import DiscussionHero from 'flarum/forum/components/DiscussionHero';
import DiscussionListItem from 'flarum/forum/components/DiscussionListItem';
import DiscussionListState from 'flarum/forum/states/DiscussionListState';
import CommentPost from 'flarum/forum/components/CommentPost';
import DiscussionList from 'flarum/forum/components/DiscussionList';
import Button from 'flarum/common/components/Button';
import userOnline from 'flarum/common/helpers/userOnline';
import listItems from 'flarum/common/helpers/listItems';
import { LevelPill } from './community';
import { has } from './features';
import { alpine, canStart, formatNumber, pattern, startDiscussion, t, tp } from './alpine';

/** The color of a discussion's first primary tag, if the tags extension is on. */
function tagColor(discussion: any): string | null {
  const tags = (discussion.tags && discussion.tags()) || [];
  const primary = tags.find((tag: any) => tag && tag.position && tag.position() !== null && !tag.isChild()) || tags[0];
  return (primary && primary.color()) || null;
}

/** "Preview" tag for a post that is being written or edited. */
function previewTag() {
  return (
    <span className="AlpinePreviewTag">
      <Icon name="far fa-eye" />
      {t('post.preview')}
    </span>
  );
}

/** The author's card for the vertical post bit. */
function authorCard(user: any, isOp: boolean) {
  const groups = (user.groups() || []).filter((group: any) => group && !group.isHidden?.() && group.id() !== '3').slice(0, 2);
  const badges = user.badges().toArray();
  const posts = user.commentCount();
  const joined = user.joinTime();
  const online = userOnline(user);
  const level = has('levels') && posts !== undefined;

  return (
    <div className="AlpinePostbit">
      <Link className="AlpinePostbit-name" href={app.route.user(user)}>
        {online ? <span className="AlpinePostbit-online">{online}</span> : null}
        {username(user)}
      </Link>

      {groups.length || isOp || level ? (
        <div className="AlpinePostbit-pills">
          {groups.map((group: any) => (
            <span className="AlpineGroupPill" style={group.color() ? { '--chip-color': group.color() } : undefined}>
              {group.icon() ? <Icon name={group.icon()} /> : null}
              {group.nameSingular()}
            </span>
          ))}
          {isOp ? <span className="AlpineOpPill">{t('post.op')}</span> : null}
          {level ? LevelPill(user) : null}
        </div>
      ) : null}

      {badges.length ? <ul className="AlpinePostbit-badges badges">{listItems(badges)}</ul> : null}

      {posts !== undefined || joined ? (
        <dl className="AlpinePostbit-stats">
          {posts !== undefined ? (
            <div>
              <dt>{t('post.stat_posts')}</dt>
              <dd>{formatNumber(posts)}</dd>
            </div>
          ) : null}
          {joined ? (
            <div>
              <dt>{t('post.stat_joined')}</dt>
              <dd>{dayjs(joined).format('MMM YYYY')}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </div>
  );
}

export default function discussion() {
  // --- Discussion list: tag color stripe and a first-post excerpt. --------
  extend(DiscussionListState.prototype, 'requestParams', function (params: any) {
    if (alpine()?.excerpt && Array.isArray(params.include) && !params.include.includes('firstPost')) {
      params.include.push('firstPost');
    }
  });

  extend(DiscussionListItem.prototype, 'elementAttrs', function (this: any, attrs: any) {
    const color = tagColor(this.attrs.discussion);
    if (color) attrs.style = { ...(attrs.style || {}), '--tag-color': color };
  });

  extend(DiscussionListItem.prototype, 'mainView', function (this: any, vnode: any) {
    if (!alpine()?.excerpt || this.attrs.params?.q || !vnode || !Array.isArray(vnode.children)) return;

    const post = this.attrs.discussion.firstPost();
    const text = post && post.contentType() === 'comment' ? (post.contentPlain() || '').trim() : '';

    if (text) vnode.children.push(m('p.DiscussionListItem-excerpt', truncate(text, 160)));
  });

  // Who took part: the starter and, when someone else, the last replier.
  extend(DiscussionListItem.prototype, 'statsItems', function (this: any, items: any) {
    const d = this.attrs.discussion;
    const people = [d.user(), d.lastPostedUser()].filter(Boolean).filter((u: any, i: number, all: any[]) => all.indexOf(u) === i);
    if (!people.length) return;

    items.add(
      'alpinePeople',
      <span className="AlpinePeople" title={people.map((u: any) => u.displayName()).join(', ')}>
        {people.map((u: any) => (
          <Avatar user={u} className="AlpinePeople-avatar" />
        ))}
      </span>,
      90
    );
  });

  // The end of the list: a closing card instead of a blank page.
  extend(DiscussionList.prototype, 'view', function (this: any, vnode: any) {
    const state = this.attrs.state;
    if (!vnode || !Array.isArray(vnode.children) || !state || state.isEmpty() || state.hasNext() || state.isLoading()) return;
    if (state.isSearchResults && state.isSearchResults()) return;

    const count = state.getPages().reduce((n: number, page: any) => n + page.items.length, 0);
    const tagsRoute = app.routes.tags ? app.route('tags') : null;

    vnode.children.push(
      <div className="AlpineListEnd">
        <span className="AlpineListEnd-icon">
          <Icon name="fas fa-flag-checkered" />
        </span>
        <div className="AlpineListEnd-text">
          <strong>{t('list_end.title')}</strong>
          <span>{tp('list_end.text', { count, formatted: formatNumber(count) })}</span>
        </div>
        <div className="AlpineListEnd-actions">
          {tagsRoute ? (
            <Link className="Button AlpineListEnd-tags" href={tagsRoute}>
              <Icon name="fas fa-tags" className="Button-icon" />
              <span className="Button-label">{t('list_end.tags')}</span>
            </Link>
          ) : null}
          {canStart() ? (
            <Button className="Button Button--primary" icon="fas fa-pen-to-square" onclick={startDiscussion}>
              {t('list_end.start')}
            </Button>
          ) : null}
        </div>
      </div>
    );
  });

  // --- Discussion header: tag color, pattern, author, and statistics. ------
  override(DiscussionHero.prototype, 'className', function (original: () => string) {
    return original() + ' AlpineDiscussionHero';
  });

  extend(DiscussionHero.prototype, 'viewItems', function (items: any) {
    const p = pattern();
    if (p) items.add('alpinePattern', p, 1000);
  });

  extend(DiscussionHero.prototype, 'view', function (this: any, vnode: any) {
    // Without a colored tag the header still gets the accent color.
    if (vnode?.attrs && !tagColor(this.attrs.discussion)) {
      vnode.attrs.style = { ...(vnode.attrs.style || {}), '--hero-bg': 'var(--color-primary-600)' };
    }
  });

  extend(DiscussionHero.prototype, 'items', function (this: any, items: any) {
    const d = this.attrs.discussion;
    const user = d.user();
    const replies = d.replyCount() || 0;

    items.add(
      'alpineMeta',
      <div className="AlpineDiscussionMeta">
        {user ? (
          <Link className="AlpineDiscussionMeta-author" href={app.route.user(user)}>
            <Avatar user={user} />
            <span>{username(user)}</span>
          </Link>
        ) : null}
        <span className="AlpineDiscussionMeta-item">
          <Icon name="far fa-calendar" />
          <span>{tp('discussion.started', { time: humanTime(d.createdAt()) })}</span>
        </span>
        <span className="AlpineDiscussionMeta-item">
          <Icon name="far fa-comment" />
          <span>{tp('discussion.replies', { count: replies, formatted: formatNumber(replies) })}</span>
        </span>
        {replies > 0 && d.lastPostedAt() ? (
          <span className="AlpineDiscussionMeta-item">
            <Icon name="fas fa-reply" />
            <span>{tp('discussion.last_reply', { time: humanTime(d.lastPostedAt()) })}</span>
          </span>
        ) : null}
      </div>,
      -10
    );
  });

  // --- Vertical post bit: the author's card in a column beside the post,
  // like the classic forum post bit (shown from tablets up; phones keep the
  // details in the post header).
  extend(CommentPost.prototype, 'sideItems', function (this: any, items: any) {
    if (alpine()?.postbit === 'horizontal') return;

    const post = this.attrs.post;
    const user = post.user();
    if (!user) return;

    const d = post.discussion();
    items.add('alpinePostbit', authorCard(user, !!(d && d.user() === user && post.number() > 1)), 50);
  });

  // Editing a post: Mark the live preview as one.
  extend(CommentPost.prototype, 'headerItems', function (this: any, items: any) {
    if (this.isEditing?.()) items.add('alpinePreview', previewTag(), 200);
  });

  // Writing a reply: The preview at the end of the discussion gets the same
  // author column and a "Preview" tag, so it reads as the post it will be.
  extend('flarum/forum/components/ReplyPlaceholder', 'view', function (this: any, vnode: any) {
    if (!vnode || !String(vnode.attrs?.className || '').includes('editing')) return;
    const user = app.session.user;
    const container = vnode.children?.find((c: any) => c && c.attrs?.className === 'Post-container');
    const side = container?.children?.find((c: any) => c && c.attrs?.className === 'Post-side');
    const main = container?.children?.find((c: any) => c && c.attrs?.className === 'Post-main');
    const header = main?.children?.find((c: any) => c && c.attrs?.className === 'Post-header');

    vnode.attrs.className += ' AlpinePreviewPost';
    if (user && side && alpine()?.postbit !== 'horizontal') side.children.push(authorCard(user, false));
    if (header) header.children.push(previewTag());
  });

  // --- Posts: author details, original poster badge, and post number. -----
  extend(CommentPost.prototype, 'headerItems', function (this: any, items: any) {
    if (!alpine()?.postDetails) return;

    const post = this.attrs.post;
    const user = post.user();
    const d = post.discussion();

    if (user) {
      (user.groups() || [])
        .filter((group: any) => group && !group.isHidden?.() && group.id() !== '3')
        .slice(0, 2)
        .forEach((group: any) => {
          items.add(
            'alpineGroup' + group.id(),
            <span className="AlpineGroupPill" style={group.color() ? { '--chip-color': group.color() } : undefined}>
              {group.icon() ? <Icon name={group.icon()} /> : null}
              {group.nameSingular()}
            </span>,
            90
          );
        });

      if (d && d.user() === user && post.number() > 1) {
        items.add('alpineOp', <span className="AlpineOpPill">{t('post.op')}</span>, 85);
      }

      const posts = user.commentCount();
      const joined = user.joinTime();

      if (posts !== undefined || joined) {
        items.add(
          'alpineAuthor',
          <span className="AlpinePostAuthor">
            {posts !== undefined ? tp('post.posts', { count: posts, formatted: formatNumber(posts) }) : null}
            {posts !== undefined && joined ? <span className="AlpineDot" /> : null}
            {joined ? tp('post.joined', { date: dayjs(joined).format('MMM YYYY') }) : null}
          </span>,
          -50
        );
      }
    }

    if (d) {
      items.add(
        'alpineNumber',
        <Link className="AlpinePostNumber" href={app.route.post(post)}>
          #{post.number()}
        </Link>,
        -100
      );
    }
  });
}

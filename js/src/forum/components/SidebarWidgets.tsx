import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import Link from 'flarum/common/components/Link';
import { alpine, AlpineUser, formatNumber, isPro, t, tp, icon, ts } from '../alpine';

interface WidgetData {
  onlineCount: number;
  online: AlpineUser[];
  top: (AlpineUser & { count: number })[];
  newest: AlpineUser[];
  trending: { id: number; slug: string; title: string; recent: number; replies: number }[];
}

let cache: WidgetData | null = null;
let loading: Promise<void> | null = null;

function load() {
  if (cache || loading || !isPro()) return;
  loading = app
    .request<WidgetData>({ method: 'GET', url: `${app.forum.attribute('apiUrl')}/alpine/widgets`, errorHandler: () => {} })
    .then((data) => {
      cache = data;
      m.redraw();
    })
    .catch(() => {});
}

function avatar(user: AlpineUser, size = 'sm') {
  const initial = (user.displayName || '?').charAt(0).toUpperCase();
  return user.avatarUrl ? (
    <img className={`Avatar AlpineWidget-avatar AlpineWidget-avatar--${size}`} src={user.avatarUrl} alt="" loading="lazy" />
  ) : (
    <span className={`Avatar AlpineWidget-avatar AlpineWidget-avatar--${size}`} style={{ '--avatar-bg': user.color || 'var(--primary)' }}>
      {initial}
    </span>
  );
}

/** Tags with the most discussions, for the tag cloud card (needs the tags extension). */
function tagCloud(): any[] {
  return app.store
    .all<any>('tags')
    .filter((tag) => typeof tag.discussionCount === 'function' && tag.discussionCount() > 0)
    .sort((a, b) => b.discussionCount() - a.discussionCount())
    .slice(0, 15);
}

function Widget(title: string, iconName: string, body: any, extra?: any) {
  return (
    <section className="AlpineWidget">
      <header className="AlpineWidget-header">
        <h3 className="AlpineWidget-title">
          {icon(iconName, { className: 'AlpineWidget-titleIcon' })}
          {title}
        </h3>
        {extra}
      </header>
      <div className="AlpineWidget-body">{body}</div>
    </section>
  );
}

/** Cards under the index sidebar: statistics (Free); online, top posters, newest (Pro). */
export default class SidebarWidgets extends Component {
  oninit(vnode: any) {
    super.oninit(vnode);
    load();
  }

  view() {
    const a = alpine();
    const widgets = a.widgets || [];
    const s = a.stats;

    return (
      <div className="AlpineWidgets">
        {widgets.includes('stats')
          ? Widget(
              ts('widgets.stats'),
              'fas fa-chart-simple',
              <dl className="AlpineWidget-stats">
                {[
                  ['far fa-comments', 'footer.discussions', s.discussions],
                  ['far fa-comment-dots', 'footer.posts', s.posts],
                  ['fas fa-users', 'footer.members', s.users],
                ].map(([i, label, value]) => (
                  <div className="AlpineWidget-stat">
                    <dt>
                      <span className="AlpineWidget-statIcon">{icon(i as string)}</span>
                      {t(label as string)}
                    </dt>
                    <dd>{formatNumber(value as number)}</dd>
                  </div>
                ))}
              </dl>
            )
          : null}

        {isPro() && cache && widgets.includes('trending') && cache.trending?.length
          ? Widget(
              ts('widgets.trending'),
              'fas fa-fire',
              <ol className="AlpineWidget-list AlpineWidget-trending">
                {cache.trending.map((d, i) => (
                  <li>
                    <Link href={app.route('discussion', { id: d.slug })} className="AlpineWidget-row AlpineWidget-topic">
                      <span className={`AlpineWidget-rank AlpineWidget-rank--${i + 1}`}>{i + 1}</span>
                      <span className="AlpineWidget-topicText">
                        <span className="AlpineWidget-name">{d.title}</span>
                        <span className="AlpineWidget-meta">{tp('widgets.trending_meta', { count: d.recent })}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )
          : null}

        {widgets.includes('tags') && tagCloud().length
          ? Widget(
              ts('widgets.tags'),
              'fas fa-tags',
              <div className="AlpineWidget-tags">
                {tagCloud().map((tag: any) => (
                  <Link className="AlpineChip" href={app.route('tag', { tags: tag.slug() })} style={tag.color() ? { '--chip-color': tag.color() } : undefined}>
                    <span className="AlpineChip-dot" />
                    {tag.name()}
                    <span className="AlpineChip-count">{formatNumber(tag.discussionCount() || 0)}</span>
                  </Link>
                ))}
              </div>
            )
          : null}

        {isPro() && cache && widgets.includes('online')
          ? Widget(
              ts('widgets.online'),
              'fas fa-signal',
              cache.online.length ? (
                <div className="AlpineWidget-faces">
                  {cache.online.map((u) => (
                    <Link href={app.route('user', { username: u.slug })} title={u.displayName} className="AlpineWidget-face">
                      {avatar(u)}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="AlpineWidget-empty">{t('widgets.nobody_online')}</p>
              ),
              <span className="AlpineWidget-badge">
                <span className="AlpinePulse" aria-hidden="true" />
                {cache.onlineCount}
              </span>
            )
          : null}

        {isPro() && cache && widgets.includes('top') && cache.top.length
          ? Widget(
              ts('widgets.top'),
              'fas fa-trophy',
              <ol className="AlpineWidget-list">
                {cache.top.map((u, i) => (
                  <li>
                    <Link href={app.route('user', { username: u.slug })} className="AlpineWidget-row">
                      <span className={`AlpineWidget-rank AlpineWidget-rank--${i + 1}`}>{i + 1}</span>
                      {avatar(u)}
                      <span className="AlpineWidget-name">{u.displayName}</span>
                      <span className="AlpineWidget-count">{formatNumber(u.count)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )
          : null}

        {isPro() && cache && widgets.includes('newest') && cache.newest.length
          ? Widget(
              ts('widgets.newest'),
              'fas fa-user-plus',
              <ul className="AlpineWidget-list">
                {cache.newest.map((u: any) => (
                  <li>
                    <Link href={app.route('user', { username: u.slug })} className="AlpineWidget-row">
                      {avatar(u)}
                      <span className="AlpineWidget-name">{u.displayName}</span>
                      <span className="AlpineWidget-meta">{u.joinedAt ? dayjs(u.joinedAt).fromNow() : ''}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          : null}
      </div>
    );
  }
}

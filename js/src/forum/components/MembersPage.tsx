import { has } from '../features';
import app from 'flarum/forum/app';
import Page from 'flarum/common/components/Page';
import PageStructure from 'flarum/forum/components/PageStructure';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import LoadingIndicator from 'flarum/common/components/LoadingIndicator';
import Button from 'flarum/common/components/Button';
import Icon from 'flarum/common/components/Icon';
import Link from 'flarum/common/components/Link';
import { formatNumber, isPro, pattern, t, tp } from '../alpine';

interface Member {
  displayName: string;
  slug: string;
  avatarUrl: string | null;
  color: string | null;
  joinedAt: string | null;
  posts: number;
  discussions: number;
  online: boolean;
  groups: { name: string; color: string | null; icon: string | null }[];
}

interface GroupOption {
  id: number;
  name: string;
  color: string | null;
  icon: string | null;
}

const SORTS = ['posts', 'discussions', 'newest', 'oldest', 'name'];

/** Member directory (Pro): search, sort, group filter, and member cards. */
export default class MembersPage extends Page {
  members: Member[] = [];
  groups: GroupOption[] = [];
  total = 0;
  page = 1;
  hasMore = false;
  loading = false;
  error = false;
  q = '';
  sort = 'posts';
  group = 0;
  timer: number | undefined;

  oninit(vnode: any) {
    super.oninit(vnode);

    // Not on this edition, or not allowed to list members: Go home instead of
    // showing an empty directory.
    if (!has('members_page') || !app.forum.attribute('canSearchUsers')) {
      m.route.set(app.route('index'), {}, { replace: true });
      return;
    }

    app.history.push('alpine.members', String(t('members.title')));
    this.load(true);
  }

  oncreate(vnode: any) {
    super.oncreate(vnode);
    app.setTitle(String(t('members.title')));
    app.setTitleCount(0);
  }

  load(reset = false) {
    if (!isPro() || !app.forum.attribute('canSearchUsers')) {
      this.error = true;
      return;
    }

    if (reset) {
      this.page = 1;
      this.members = [];
    }

    this.loading = true;
    app
      .request<{ total: number; hasMore: boolean; members: Member[]; groups: GroupOption[] }>({
        method: 'GET',
        url: `${app.forum.attribute('apiUrl')}/alpine/members`,
        params: { q: this.q, sort: this.sort, group: this.group || undefined, page: this.page },
      })
      .then((res) => {
        this.members = reset ? res.members : this.members.concat(res.members);
        this.groups = res.groups;
        this.total = res.total;
        this.hasMore = res.hasMore;
      })
      .catch(() => (this.error = true))
      .finally(() => {
        this.loading = false;
        m.redraw();
      });
  }

  search(value: string) {
    this.q = value;
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.load(true), 300);
  }

  view() {
    return (
      <PageStructure className="AlpineMembersPage" hero={() => this.hero()} sidebar={() => <IndexSidebar />}>
        {this.error ? <p className="AlpineMembers-empty">{t('members.unavailable')}</p> : this.content()}
      </PageStructure>
    );
  }

  hero() {
    return (
      <header className="Hero AlpinePageHero">
        {pattern()}
        <div className="container">
          <span className="AlpineHero-eyebrow">
            <Icon name="fas fa-users" />
            {app.forum.attribute('title')}
          </span>
          <h1 className="Hero-title">{t('members.title')}</h1>
          <p className="Hero-subtitle">{t('members.subtitle')}</p>
          <div className="AlpineHero-stats">
            <span className="AlpineHero-stat">
              <Icon name="fas fa-users" />
              <span>{tp('members.count', { count: this.total, formatted: formatNumber(this.total) })}</span>
            </span>
          </div>
        </div>
      </header>
    );
  }

  content() {
    return (
      <div className="AlpineMembers">
        <div className="AlpineMembers-toolbar">
          <label className="AlpineMembers-search">
            <Icon name="fas fa-magnifying-glass" />
            <input
              className="FormControl"
              type="search"
              placeholder={String(t('members.search'))}
              aria-label={String(t('members.search'))}
              value={this.q}
              oninput={(e: InputEvent) => this.search((e.target as HTMLInputElement).value)}
            />
          </label>
          <select
            className="FormControl AlpineMembers-sort"
            aria-label={String(t('members.sort'))}
            value={this.sort}
            onchange={(e: Event) => {
              this.sort = (e.target as HTMLSelectElement).value;
              this.load(true);
            }}
          >
            {SORTS.map((s) => (
              <option value={s}>{t(`members.sort_${s}`)}</option>
            ))}
          </select>
        </div>

        {this.groups.length ? (
          <div className="AlpineMembers-groups">
            {[{ id: 0, name: String(t('members.all')), color: null, icon: null } as GroupOption, ...this.groups].map((g) => (
              <button
                type="button"
                className={'AlpineChip' + (this.group === g.id ? ' is-active' : '')}
                style={g.color ? { '--chip-color': g.color } : undefined}
                aria-pressed={this.group === g.id ? 'true' : 'false'}
                onclick={() => {
                  this.group = g.id;
                  this.load(true);
                }}
              >
                {g.icon ? <Icon name={g.icon} /> : <span className="AlpineChip-dot" />}
                {g.name}
              </button>
            ))}
          </div>
        ) : null}

        {!this.loading && !this.members.length ? <p className="AlpineMembers-empty">{t('members.none')}</p> : null}

        <ul className="AlpineMembers-grid">
          {this.members.map((u) => (
            <li className="AlpineMember" style={{ '--member-color': u.color || 'var(--color-primary-500)' }}>
              <Link className="AlpineMember-cover" href={app.route('user', { username: u.slug })} tabindex="-1" aria-hidden="true" />
              <Link className="AlpineMember-avatar" href={app.route('user', { username: u.slug })}>
                {u.avatarUrl ? (
                  <img className="Avatar" src={u.avatarUrl} alt="" loading="lazy" />
                ) : (
                  <span className="Avatar" style={{ '--avatar-bg': u.color || 'var(--primary)' }}>
                    {(u.displayName || '?').charAt(0).toUpperCase()}
                  </span>
                )}
                {u.online ? <span className="AlpineMember-online" title={String(t('members.online'))} /> : null}
              </Link>
              <Link className="AlpineMember-name" href={app.route('user', { username: u.slug })}>
                {u.displayName}
              </Link>
              {u.groups.length ? (
                <div className="AlpineMember-groups">
                  {u.groups.slice(0, 2).map((g) => (
                    <span className="AlpineGroupPill" style={g.color ? { '--chip-color': g.color } : undefined}>
                      {g.icon ? <Icon name={g.icon} /> : null}
                      {g.name}
                    </span>
                  ))}
                </div>
              ) : null}
              <dl className="AlpineMember-stats">
                <div>
                  <dt>{t('members.posts')}</dt>
                  <dd>{formatNumber(u.posts)}</dd>
                </div>
                <div>
                  <dt>{t('members.discussions')}</dt>
                  <dd>{formatNumber(u.discussions)}</dd>
                </div>
              </dl>
              {u.joinedAt ? <p className="AlpineMember-joined">{tp('post.joined', { date: dayjs(u.joinedAt).format('MMM YYYY') })}</p> : null}
            </li>
          ))}
        </ul>

        {this.loading ? <LoadingIndicator /> : null}
        {this.hasMore && !this.loading ? (
          <div className="AlpineMembers-more">
            <Button
              className="Button"
              onclick={() => {
                this.page++;
                this.load();
              }}
            >
              {t('members.more')}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }
}

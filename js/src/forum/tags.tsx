import app from 'flarum/forum/app';
import { extend, override } from 'flarum/common/extend';
import Link from 'flarum/common/components/Link';
import Icon from 'flarum/common/components/Icon';
import humanTime from 'flarum/common/helpers/humanTime';
import TagsPage from 'ext:flarum/tags/forum/components/TagsPage';
import TagHero from 'ext:flarum/tags/forum/components/TagHero';
import sortTags from 'ext:flarum/tags/common/utils/sortTags';
import { alpine, formatNumber, pattern, t, tp } from './alpine';

const tagIconView = (tag: any) =>
  tag.icon() ? <Icon name={tag.icon()} /> : <span className="AlpineTagIcon-letter">{tag.name().charAt(0)}</span>;

/** A category card on the tags page. */
function tagCard(tag: any) {
  const color = tag.color() || null;
  const children = sortTags((tag.children() || []) as any[]);
  const last = tag.lastPostedDiscussion();
  const href = (app.route as any).tag(tag);

  return (
    <li className="AlpineTagCard" style={color ? { '--tag-color': color } : undefined}>
      <Link className="AlpineTagCard-cover" href={href} aria-hidden="true" tabindex="-1">
        {pattern()}
        <span className="AlpineTagCard-icon">{tagIconView(tag)}</span>
      </Link>
      <div className="AlpineTagCard-body">
        <h3 className="AlpineTagCard-name">
          <Link href={href}>{tag.name()}</Link>
        </h3>
        {tag.description() ? <p className="AlpineTagCard-description">{tag.description()}</p> : null}
        {children.length ? (
          <div className="AlpineTagCard-children">
            {children.map((child: any) => (
              <Link className="AlpineChip" href={(app.route as any).tag(child)} style={child.color() ? { '--chip-color': child.color() } : undefined}>
                <span className="AlpineChip-dot" />
                {child.name()}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
      <div className="AlpineTagCard-footer">
        <span className="AlpineTagCard-count">
          <Icon name="far fa-comments" />
          <span>{tp('tags.discussions', { count: tag.discussionCount() || 0 })}</span>
        </span>
        {last ? (
          <Link className="AlpineTagCard-last" href={app.route.discussion(last, last.lastPostNumber())}>
            <span className="AlpineTagCard-lastTitle">{last.title()}</span>
            <span className="AlpineTagCard-lastTime">{humanTime(last.lastPostedAt())}</span>
          </Link>
        ) : (
          <span className="AlpineTagCard-last AlpineTagCard-last--empty">{t('tags.empty')}</span>
        )}
      </div>
    </li>
  );
}

export default function tags() {
  // The tags extension is optional: Without it, these modules are missing.
  if (!TagsPage || !TagHero) return;

  // Tags page: a page header, category cards, and a tag cloud with counts.
  override(TagsPage.prototype, 'hero', function () {
    const all = app.store.all<any>('tags');
    const categories = all.filter((tag) => tag.position() !== null && !tag.isChild()).length;

    return (
      <header className="Hero AlpinePageHero">
        {pattern()}
        <div className="container">
          <span className="AlpineHero-eyebrow">
            <Icon name="fas fa-tags" />
            {app.forum.attribute('title')}
          </span>
          <h1 className="Hero-title">{t('tags.title')}</h1>
          <p className="Hero-subtitle">{t('tags.subtitle')}</p>
          <div className="AlpineHero-stats">
            <span className="AlpineHero-stat">
              <Icon name="fas fa-layer-group" />
              <span>{tp('tags.categories', { count: categories })}</span>
            </span>
            <span className="AlpineHero-stat">
              <Icon name="far fa-comments" />
              <span>{tp('tags.discussions', { count: alpine()?.stats?.discussions ?? 0 })}</span>
            </span>
          </div>
        </div>
      </header>
    );
  });

  override(TagsPage.prototype, 'tagTileListView', (original: any, pinned: any) => (
    <ul className="AlpineTagGrid">{pinned.map(tagCard)}</ul>
  ));

  override(TagsPage.prototype, 'cloudView', (original: any, cloud: any) => (
    <section className="AlpineTagCloud">
      <h2 className="AlpineSection-title">{t('tags.more')}</h2>
      <div className="AlpineTagCloud-list">
        {cloud.map((tag: any) => (
          <Link className="AlpineChip AlpineChip--large" href={(app.route as any).tag(tag)} style={tag.color() ? { '--chip-color': tag.color() } : undefined}>
            <span className="AlpineChip-dot" />
            {tag.name()}
            <span className="AlpineChip-count">{formatNumber(tag.discussionCount() || 0)}</span>
          </Link>
        ))}
      </div>
    </section>
  ));

  // Category header: pattern, icon tile, breadcrumb, stats, and subcategories.
  override(TagHero.prototype, 'className', function (this: any, original: () => string) {
    return original() + ' AlpineTagHero';
  });

  extend(TagHero.prototype, 'viewItems', function (this: any, items: any) {
    const p = pattern();
    if (p) items.add('alpinePattern', p, 1000);
  });

  override(TagHero.prototype, 'contentItems', function (this: any, original: () => any) {
    const items = original();
    const tag = this.attrs.model;
    const parent = tag.parent && tag.parent();
    const children = sortTags((tag.children() || []) as any[]);

    items.remove('tag-title');
    items.remove('tag-subtitle');

    items.add(
      'alpineCrumbs',
      <nav className="AlpineCrumbs" aria-label={t('tags.title')}>
        <Link href={app.route('tags')}>{t('tags.title')}</Link>
        {parent ? [<Icon name="fas fa-chevron-right" />, <Link href={(app.route as any).tag(parent)}>{parent.name()}</Link>] : null}
      </nav>,
      110
    );

    items.add(
      'alpineHead',
      <div className="AlpineTagHero-head">
        <span className="AlpineTagHero-icon">{tagIconView(tag)}</span>
        <div className="AlpineTagHero-text">
          <h1 className="Hero-title">{tag.name()}</h1>
          {tag.description() ? <div className="Hero-subtitle">{tag.description()}</div> : null}
        </div>
      </div>,
      100
    );

    items.add(
      'alpineStats',
      <div className="AlpineHero-stats">
        <span className="AlpineHero-stat">
          <Icon name="far fa-comments" />
          <span>{tp('tags.discussions', { count: tag.discussionCount() || 0 })}</span>
        </span>
        {tag.lastPostedAt() ? (
          <span className="AlpineHero-stat">
            <Icon name="far fa-clock" />
            <span>{tp('tags.last_activity', { time: humanTime(tag.lastPostedAt()) })}</span>
          </span>
        ) : null}
        {children.map((child: any) => (
          <Link className="AlpineHero-stat AlpineHero-stat--link" href={(app.route as any).tag(child)}>
            {child.icon() ? <Icon name={child.icon()} /> : <Icon name="fas fa-hashtag" />}
            {child.name()}
          </Link>
        ))}
      </div>,
      80
    );

    return items;
  });
}

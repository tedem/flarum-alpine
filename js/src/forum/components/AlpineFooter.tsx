import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import Link from 'flarum/common/components/Link';
import { alpine, formatNumber, isExternal, routerPath, t, icon, brandMark, ts } from '../alpine';
import { openCookieSettings } from '../consent';

const SOCIAL_ICONS: Record<string, string> = {
  facebook: 'fab fa-facebook-f',
  x: 'fab fa-x-twitter',
  instagram: 'fab fa-instagram',
  discord: 'fab fa-discord',
  youtube: 'fab fa-youtube',
  github: 'fab fa-github',
  linkedin: 'fab fa-linkedin-in',
  tiktok: 'fab fa-tiktok',
};

function FooterLink(label: string, url: string) {
  const path = routerPath(url);
  const external = isExternal(url);
  return (
    <li>
      <Link href={path ?? url} external={path === null} target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>
        {label}
      </Link>
    </li>
  );
}

/**
 * The site footer: about text, statistics, social links, and link columns,
 * ported from the MyBB theme's footer.
 */
export default class AlpineFooter extends Component {
  view() {
    const a = alpine();
    const title = app.forum.attribute<string>('title');
    const about = a.footer.about || app.forum.attribute<string>('description');
    const logo = app.forum.attribute<string>('logoUrl');
    const stats = a.stats;
    const year = new Date().getFullYear();
    const hasTags = !!app.routes.tags;

    return (
      <footer className="AlpineFooter">
        <div className="container">
          <div className="AlpineFooter-grid">
            <div className="AlpineFooter-about">
              <Link className="AlpineFooter-brand" href={app.route('index')}>
                {logo ? <img className="AlpineFooter-logo" src={logo} alt="" /> : brandMark()}
                <span>{title}</span>
              </Link>
              {about ? <p className="AlpineFooter-text">{about}</p> : null}

              {a.footer.stats ? (
                <dl className="AlpineFooter-stats">
                  <div className="AlpineFooter-stat">
                    <dt>{icon('fas fa-users')}{t('footer.members')}</dt>
                    <dd>{formatNumber(stats.users)}</dd>
                  </div>
                  <div className="AlpineFooter-stat">
                    <dt>{icon('far fa-comments')}{t('footer.discussions')}</dt>
                    <dd>{formatNumber(stats.discussions)}</dd>
                  </div>
                  <div className="AlpineFooter-stat">
                    <dt>{icon('far fa-comment-dots')}{t('footer.posts')}</dt>
                    <dd>{formatNumber(stats.posts)}</dd>
                  </div>
                </dl>
              ) : null}

              {a.footer.stats && stats.newest ? (
                <p className="AlpineFooter-newest">
                  <span className="AlpinePulse" aria-hidden="true" />
                  {t('footer.newest')}: <Link href={app.route('user', { username: stats.newest.slug })}>{stats.newest.displayName}</Link>
                </p>
              ) : null}

              {Object.keys(a.footer.social).length ? (
                <div className="AlpineFooter-social">
                  {Object.entries(a.footer.social).map(([network, url]) => (
                    <a href={url} target="_blank" rel="noopener me" aria-label={network} title={network}>
                      {icon(SOCIAL_ICONS[network] || 'fas fa-link')}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="AlpineFooter-columns">
              <nav aria-label={t('footer.community')}>
                <h2 className="AlpineFooter-title">{t('footer.community')}</h2>
                <ul className="AlpineFooter-links">
                  {FooterLink(ts('footer.all_discussions'), '/')}
                  {hasTags ? FooterLink(ts('footer.tags'), '/tags') : null}
                  {app.session.user ? FooterLink(ts('footer.settings'), '/settings') : null}
                </ul>
              </nav>

              {a.footer.links.length ? (
                <nav aria-label={t('footer.resources')}>
                  <h2 className="AlpineFooter-title">{t('footer.resources')}</h2>
                  <ul className="AlpineFooter-links">{a.footer.links.map((l) => FooterLink(l.label, l.url))}</ul>
                </nav>
              ) : null}

              <nav aria-label={t('footer.legal')}>
                <h2 className="AlpineFooter-title">{t('footer.legal')}</h2>
                <ul className="AlpineFooter-links">
                  {a.legal.map((page) => FooterLink(ts(`legal.${page}`), `/legal/${page}`))}
                  {a.cookie.enabled ? (
                    <li>
                      <button type="button" className="AlpineFooter-linkButton" onclick={openCookieSettings}>
                        {t('footer.cookie_settings')}
                      </button>
                    </li>
                  ) : null}
                </ul>
              </nav>
            </div>
          </div>

          <div className="AlpineFooter-bottom">
            <p>
              © {year} {title}
            </p>
            {a.footer.credit ? (
              <p className="AlpineFooter-credit">
                {t('footer.powered_by')} <a href="https://flarum.org" target="_blank" rel="noopener">Flarum</a> ·{' '}
                {t('footer.theme')} <a href="https://tedem.dev" target="_blank" rel="noopener">Alpine</a>
              </p>
            ) : null}
          </div>
        </div>
      </footer>
    );
  }
}

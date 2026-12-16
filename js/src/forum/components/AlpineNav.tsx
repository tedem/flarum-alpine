import Component, { ComponentAttrs } from 'flarum/common/Component';
import Link from 'flarum/common/components/Link';
import { AlpineLink, isExternal, routerPath, t , icon } from '../alpine';

export interface AlpineNavAttrs extends ComponentAttrs {
  links: AlpineLink[];
}

/**
 * The row of links under the header, like the MyBB theme's forum menu:
 * icons, and an underline under the current page.
 */
export default class AlpineNav extends Component<AlpineNavAttrs> {
  view() {
    const here = m.route.get() || '/';

    return (
      <nav className="AlpineNav" aria-label={t('nav_label')}>
        <div className="container">
          <ul className="AlpineNav-list">
            {this.attrs.links.map((link) => {
              const path = routerPath(link.url);
              const external = isExternal(link.url);
              const active = path !== null && (path === '/' ? here === '/' || here.startsWith('/?') : here.startsWith(path));

              return (
                <li>
                  <Link
                    className={'AlpineNav-link' + (active ? ' active' : '')}
                    href={path ?? link.url}
                    external={path === null}
                    aria-current={active ? 'page' : undefined}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener' : undefined}
                  >
                    {link.icon ? icon(link.icon, { className: 'AlpineNav-icon' }) : null}
                    <span>{link.label}</span>
                    {external ? icon('fas fa-arrow-up-right-from-square', { className: 'AlpineNav-external' }) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    );
  }
}

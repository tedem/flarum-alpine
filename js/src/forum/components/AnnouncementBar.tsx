import Component from 'flarum/common/Component';
import Link from 'flarum/common/components/Link';
import { alpine, isExternal, routerPath, t , icon } from '../alpine';

const STYLES: Record<string, string> = {
  primary: 'fas fa-bullhorn',
  info: 'fas fa-circle-info',
  success: 'fas fa-circle-check',
  warning: 'fas fa-triangle-exclamation',
  danger: 'fas fa-circle-exclamation',
};

/** Pro: a dismissible announcement above the page. Dismissal lasts until the text changes. */
export default class AnnouncementBar extends Component {
  hidden = false;

  oninit(vnode: any) {
    super.oninit(vnode);
    const a = alpine().announcement!;
    try {
      this.hidden = localStorage.getItem('alpine-announcement') === a.id;
    } catch (e) {}
  }

  view() {
    const a = alpine().announcement;
    if (!a || !a.enabled || !a.text || this.hidden) return null;

    const style = STYLES[a.style] ? a.style : 'primary';
    const path = a.link ? routerPath(a.link) : null;

    return (
      <div className={`AlpineAnnouncement AlpineAnnouncement--${style}`} role="status">
        <div className="container AlpineAnnouncement-inner">
          {icon(STYLES[style], { className: 'AlpineAnnouncement-icon' })}
          <p className="AlpineAnnouncement-text">{a.text}</p>
          {a.link ? (
            <Link className="AlpineAnnouncement-link" href={path ?? a.link} external={path === null} target={isExternal(a.link) ? '_blank' : undefined}>
              {t('announcement.more')} {icon('fas fa-arrow-right')}
            </Link>
          ) : null}
          <button
            type="button"
            className="AlpineAnnouncement-close"
            aria-label={t('announcement.dismiss')}
            onclick={() => {
              this.hidden = true;
              try {
                localStorage.setItem('alpine-announcement', a.id);
              } catch (e) {}
            }}
          >
            {icon('fas fa-xmark')}
          </button>
        </div>
      </div>
    );
  }
}

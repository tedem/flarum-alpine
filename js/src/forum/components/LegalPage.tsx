import app from 'flarum/forum/app';
import Page from 'flarum/common/components/Page';
import LoadingIndicator from 'flarum/common/components/LoadingIndicator';
import Link from 'flarum/common/components/Link';
import { alpine, t, icon, ts } from '../alpine';

/** /legal/:page: terms, privacy, and cookie policy, written in the admin panel. */
export default class LegalPage extends Page {
  html: string | null = null;
  page = '';
  failed = false;

  oninit(vnode: any) {
    super.oninit(vnode);
    this.load(m.route.param('page'));
  }

  onbeforeupdate(vnode: any) {
    super.onbeforeupdate?.(vnode);
    const page = m.route.param('page');
    if (page !== this.page) this.load(page);
  }

  load(page: string) {
    this.page = page;
    this.html = null;
    this.failed = false;
    app.setTitle(ts(`legal.${page}`));

    // The server rendered the first page into the document.
    const preloaded = document.querySelector('#flarum-content .AlpineLegal-content');
    if (preloaded && !(this as any).usedPreload) {
      (this as any).usedPreload = true;
      this.html = preloaded.innerHTML;
      return;
    }

    app
      .request<{ html: string }>({ method: 'GET', url: `${app.forum.attribute('apiUrl')}/alpine/legal/${page}`, errorHandler: () => {} })
      .then((data) => (this.html = data.html))
      .catch(() => (this.failed = true))
      .finally(() => m.redraw());
  }

  view() {
    const pages = alpine().legal;

    return (
      <div className="AlpineLegal">
        <div className="container">
          <div className="AlpineLegal-layout">
            <nav className="AlpineLegal-nav" aria-label={t('footer.legal')}>
              <h2 className="AlpineLegal-navTitle">{t('footer.legal')}</h2>
              {pages.map((page) => (
                <Link className={'AlpineLegal-navLink' + (page === this.page ? ' active' : '')} href={app.route('alpine.legal', { page })}>
                  {icon(page === 'terms' ? 'fas fa-file-contract' : page === 'privacy' ? 'fas fa-user-shield' : 'fas fa-cookie-bite')}
                  {t(`legal.${page}`)}
                </Link>
              ))}
            </nav>
            <article className="AlpineLegal-article">
              <header className="AlpineLegal-header">
                <span className="AlpineLegal-eyebrow">{t('footer.legal')}</span>
                <h1>{t(`legal.${this.page}`)}</h1>
              </header>
              {this.failed ? (
                <p className="AlpineLegal-empty">{t('legal.missing')}</p>
              ) : this.html === null ? (
                <LoadingIndicator />
              ) : (
                <div className="AlpineLegal-content Post-body">{m.trust(this.html)}</div>
              )}
            </article>
          </div>
        </div>
      </div>
    );
  }
}

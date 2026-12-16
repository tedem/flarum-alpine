import app from 'flarum/forum/app';
import { extend, override } from 'flarum/common/extend';
import Footer from 'flarum/forum/components/Footer';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import WelcomeHero from 'flarum/forum/components/WelcomeHero';
import Button from 'flarum/common/components/Button';
import LinkButton from 'flarum/common/components/LinkButton';
import AlpineNav from './components/AlpineNav';
import AlpineFooter from './components/AlpineFooter';
import AnnouncementBar from './components/AnnouncementBar';
import CookieConsent from './components/CookieConsent';
import LegalPage from './components/LegalPage';
import SidebarWidgets from './components/SidebarWidgets';
import hoverCards from './hoverCards';
import tags from './tags';
import discussion from './discussion';
import features from './features';
import pro from './pro';
import community from './community';
import { backToTop, readingProgress } from './extras';
import { getConsent, runConsentedScripts } from './consent';
import { ALPINE_MARK, alpine, isExternal, isPro, routerPath, t } from './alpine';

app.initializers.add('tedem-alpine', () => {
  app.routes['alpine.legal'] = { path: '/legal/:page', component: LegalPage };

  tags();
  discussion();
  features();
  pro();
  community();

  // Footer: core renders nothing; Alpine fills it.
  override(Footer.prototype, 'view', () => m(AlpineFooter));

  // Statistics and community cards under the sidebar menu.
  extend(IndexSidebar.prototype, 'items', (items) => {
    if ((alpine()?.widgets || []).length) items.add('alpineWidgets', m(SidebarWidgets), -100);
  });

  // Welcome hero: an eyebrow line and call-to-action buttons.
  extend(WelcomeHero.prototype, 'contentItems', (items) => {
    const a = alpine();
    items.add('alpineEyebrow', m('span.AlpineHero-eyebrow', [m('span.AlpinePulse'), app.forum.attribute('title')]), 110);

    const actions = [];
    if (isPro() && a.hero?.cta && a.hero.ctaUrl) {
      const path = routerPath(a.hero.ctaUrl);
      actions.push(
        m(LinkButton, { className: 'Button Button--primary', href: path ?? a.hero.ctaUrl, external: path === null, target: isExternal(a.hero.ctaUrl) ? '_blank' : undefined, icon: 'fas fa-arrow-right' }, a.hero.cta)
      );
    } else if (!app.session.user && app.forum.attribute('allowSignUp')) {
      actions.push(m(Button, { className: 'Button Button--primary', icon: 'fas fa-user-plus', onclick: () => app.modal.show(() => import('flarum/forum/components/SignUpModal')) }, t('hero.join')));
    }
    actions.push(m(LinkButton, { className: 'Button', href: app.route('index', { sort: 'top' }), icon: 'fas fa-fire' }, t('hero.popular')));
    items.add('alpineActions', m('.AlpineHero-actions', actions), -10);
  });

  extend(app, 'mount', function () {
    const a = alpine();
    if (!a) return;

    document.body.classList.add(`alpine-edition-${a.edition}`);
    if (isPro() && a.listLayout === 'cards') document.body.classList.add('alpine-list-cards');
    if (a.postbit !== 'horizontal') document.body.classList.add('alpine-postbit-vertical');

    // Brand mark: the forum's initial in a gradient tile when there is no logo.
    const home = document.getElementById('home-link');
    if (home && !home.querySelector('img')) {
      const mark = document.createElement('span');
      mark.className = 'AlpineBrand-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.innerHTML = ALPINE_MARK;
      home.prepend(mark);
    }

    const content = document.querySelector('.App-content');
    if (content) {
      const top = document.createElement('div');
      top.id = 'alpine-top';
      content.prepend(top);
      m.mount(top, {
        view: () => [isPro() ? m(AnnouncementBar) : null, a.nav.length ? m(AlpineNav, { links: a.nav }) : null],
      });
    }

    if (a.cookie.enabled) {
      const cookie = document.createElement('div');
      cookie.id = 'alpine-cookie';
      document.body.appendChild(cookie);
      m.mount(cookie, CookieConsent);
      if (getConsent() === 'all') runConsentedScripts();
    } else {
      runConsentedScripts();
    }

    if (isPro()) {
      if (a.hoverCards) hoverCards();
      if (a.backToTop) backToTop();
      if (a.readingProgress) readingProgress();
    }
  });
});

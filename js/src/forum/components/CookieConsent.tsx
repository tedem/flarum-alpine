import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import Link from 'flarum/common/components/Link';
import { alpine, t, icon } from '../alpine';
import { bannerVisible, getConsent, setConsent } from '../consent';

/** A card in the bottom-left corner: "Only necessary" / "Accept all". */
export default class CookieConsent extends Component {
  view() {
    if (!bannerVisible()) return null;

    const text = alpine().cookie.text || t('cookie.text');
    const policy = alpine().legal.includes('cookies') ? app.route('alpine.legal', { page: 'cookies' }) : alpine().legal.includes('privacy') ? app.route('alpine.legal', { page: 'privacy' }) : null;
    const current = getConsent();

    return (
      <div className="AlpineCookie" role="region" aria-labelledby="alpine-cookie-title">
        <div className="AlpineCookie-icon" aria-hidden="true">
          {icon('fas fa-cookie-bite')}
        </div>
        <div className="AlpineCookie-body">
          <h2 id="alpine-cookie-title" className="AlpineCookie-title">
            {t('cookie.title')}
          </h2>
          <p className="AlpineCookie-text">
            {text}{' '}
            {policy ? (
              <Link href={policy} className="AlpineCookie-more">
                {t('cookie.more')}
              </Link>
            ) : null}
          </p>
          {current ? <p className="AlpineCookie-current">{t(`cookie.current_${current}`)}</p> : null}
          <div className="AlpineCookie-actions">
            <Button className="Button Button--compact" onclick={() => setConsent('necessary')}>
              {t('cookie.necessary')}
            </Button>
            <Button className="Button Button--primary Button--compact" onclick={() => setConsent('all')}>
              {t('cookie.accept')}
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

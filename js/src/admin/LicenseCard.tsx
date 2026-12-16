import app from 'flarum/admin/app';
import Component from 'flarum/common/Component';
import Icon from 'flarum/common/components/Icon';

const t = (key: string, params?: any) => app.translator.trans(`tedem-alpine.admin.license.${key}`, params);

/** Shows the edition and the license state above the settings. */
export default class LicenseCard extends Component {
  view() {
    const state = app.forum.attribute<any>('alpineLicense') || { status: 'none' };
    const pro = state.status === 'valid';

    return (
      <div className={'AlpineLicense AlpineLicense--' + (pro ? 'pro' : 'free')}>
        <div className="AlpineLicense-icon">
          <Icon name={pro ? 'fas fa-crown' : 'fas fa-mountain'} />
        </div>
        <div className="AlpineLicense-body">
          <h3 className="AlpineLicense-title">
            {pro ? t('pro_title') : t('free_title')}
            <span className="AlpineLicense-badge">{pro ? 'PRO' : 'FREE'}</span>
          </h3>
          <p className="AlpineLicense-text">
            {state.status === 'none' ? t('none') : null}
            {state.status === 'valid'
              ? t('valid', { domain: state.domain, date: dayjs.unix(state.updates).format('LL') })
              : null}
            {['invalid', 'revoked', 'domain', 'expired'].includes(state.status)
              ? t(state.status, { domain: state.domain, date: state.updates ? dayjs.unix(state.updates).format('LL') : '' })
              : null}
          </p>
          {!pro ? (
            <a className="Button Button--primary AlpineLicense-buy" href="https://tedem.dev/contact" target="_blank" rel="noopener">
              {t('buy')}
            </a>
          ) : null}
        </div>
      </div>
    );
  }
}

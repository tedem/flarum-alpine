import Extend from 'flarum/common/extenders';
import app from 'flarum/admin/app';
import LicenseCard from './LicenseCard';

const ACCENTS = ['indigo', 'blue', 'sky', 'teal', 'emerald', 'violet', 'rose', 'orange'];
const RADII = ['compact', 'default', 'round'];
const PATTERNS = ['dots', 'grid', 'diagonal', 'waves', 'circuit', 'none'];

const t = (key: string) => app.translator.trans(`tedem-alpine.admin.settings.${key}`);
const isPro = () => app.forum.attribute<any>('alpineLicense')?.status === 'valid';

const heading = (key: string, pro = false) => () => () => (
  <h3 className="AlpineSettings-heading">
    {t(`section_${key}`)}
    {pro ? <span className={'AlpineSettings-pro' + (isPro() ? '' : ' locked')}>PRO</span> : null}
  </h3>
);

const proHint = () => () => (isPro() ? null : <p className="AlpineSettings-hint">{t('pro_hint')}</p>);

export default [
  new Extend.Admin()
    // License.
    .setting(() => () => <LicenseCard />, 300)
    .setting(() => ({ setting: 'tedem-alpine.license_key', type: 'text', label: t('license_label'), help: t('license_help'), placeholder: 'ALPINE-...' }), 290)

    // Navigation.
    .setting(heading('navigation'), 280)
    .setting(() => ({ setting: 'tedem-alpine.nav_links', type: 'textarea', label: t('nav_links_label'), help: t('nav_links_help'), rows: 5 }), 270)

    // Footer.
    .setting(heading('footer'), 260)
    .setting(() => ({ setting: 'tedem-alpine.footer_about', type: 'textarea', label: t('footer_about_label'), help: t('footer_about_help'), rows: 3 }), 250)
    .setting(() => ({ setting: 'tedem-alpine.footer_links', type: 'textarea', label: t('footer_links_label'), help: t('footer_links_help'), rows: 4 }), 245)
    .setting(() => ({ setting: 'tedem-alpine.footer_stats', type: 'boolean', label: t('footer_stats_label') }), 240)
    .setting(() => ({ setting: 'tedem-alpine.social_facebook', type: 'url', label: 'Facebook', placeholder: 'https://facebook.com/...' }), 235)
    .setting(() => ({ setting: 'tedem-alpine.social_x', type: 'url', label: 'X', placeholder: 'https://x.com/...' }), 234)
    .setting(() => ({ setting: 'tedem-alpine.social_instagram', type: 'url', label: 'Instagram', placeholder: 'https://instagram.com/...' }), 233)
    .setting(() => ({ setting: 'tedem-alpine.social_discord', type: 'url', label: 'Discord', placeholder: 'https://discord.gg/...' }), 232)
    .setting(() => ({ setting: 'tedem-alpine.social_youtube', type: 'url', label: 'YouTube', placeholder: 'https://youtube.com/@...' }), 231)
    .setting(() => ({ setting: 'tedem-alpine.social_github', type: 'url', label: 'GitHub', placeholder: 'https://github.com/...' }), 230)
    .setting(() => ({ setting: 'tedem-alpine.social_linkedin', type: 'url', label: 'LinkedIn', placeholder: 'https://linkedin.com/...' }), 229)
    .setting(() => ({ setting: 'tedem-alpine.social_tiktok', type: 'url', label: 'TikTok', placeholder: 'https://tiktok.com/@...' }), 228)

    // Cookies and legal pages.
    .setting(heading('legal'), 220)
    .setting(() => ({ setting: 'tedem-alpine.cookie_enabled', type: 'boolean', label: t('cookie_enabled_label'), help: t('cookie_enabled_help') }), 215)
    .setting(() => ({ setting: 'tedem-alpine.cookie_text', type: 'textarea', label: t('cookie_text_label'), help: t('cookie_text_help'), rows: 3 }), 210)
    .setting(() => ({ setting: 'tedem-alpine.legal_terms', type: 'textarea', label: t('legal_terms_label'), help: t('legal_help'), rows: 8 }), 205)
    .setting(() => ({ setting: 'tedem-alpine.legal_privacy', type: 'textarea', label: t('legal_privacy_label'), help: t('legal_help'), rows: 8 }), 204)
    .setting(() => ({ setting: 'tedem-alpine.legal_cookies', type: 'textarea', label: t('legal_cookies_label'), help: t('legal_help'), rows: 8 }), 203)

    // Features (free).
    .setting(heading('features'), 191)
    .setting(() => ({ setting: 'tedem-alpine.seo_enabled', type: 'boolean', label: t('seo_enabled_label'), help: t('seo_enabled_help') }), 190.9)
    .setting(() => ({ setting: 'tedem-alpine.og_image', type: 'text', label: t('og_image_label'), help: t('og_image_help'), placeholder: 'https://.../share.png' }), 190.8)
    .setting(() => ({ setting: 'tedem-alpine.share_enabled', type: 'boolean', label: t('share_enabled_label') }), 190.7)
    .setting(() => ({ setting: 'tedem-alpine.mobile_tabbar', type: 'boolean', label: t('mobile_tabbar_label') }), 190.6)
    .setting(() => ({ setting: 'tedem-alpine.code_tools', type: 'boolean', label: t('code_tools_label') }), 190.5)
    .setting(() => ({ setting: 'tedem-alpine.lightbox', type: 'boolean', label: t('lightbox_label') }), 190.4)
    .setting(() => ({ setting: 'tedem-alpine.recent_replies', type: 'boolean', label: t('recent_replies_label'), help: t('recent_replies_help') }), 190.35)
    .setting(() => ({ setting: 'tedem-alpine.related_discussions', type: 'boolean', label: t('related_discussions_label') }), 190.34)
    .setting(() => ({ setting: 'tedem-alpine.drafts', type: 'boolean', label: t('drafts_label') }), 190.33)
    .setting(() => ({ setting: 'tedem-alpine.shortcuts', type: 'boolean', label: t('shortcuts_label') }), 190.32)
    .setting(() => ({ setting: 'tedem-alpine.widget_tags', type: 'boolean', label: t('widget_tags_label') }), 196)

    // Discussions.
    .setting(heading('discussions'), 194)
    .setting(() => ({ setting: 'tedem-alpine.list_excerpt', type: 'boolean', label: t('list_excerpt_label') }), 193)
    .setting(() => ({ setting: 'tedem-alpine.post_details', type: 'boolean', label: t('post_details_label') }), 192)
    .setting(() => ({ setting: 'tedem-alpine.postbit', type: 'select', label: t('postbit_label'), help: t('postbit_help'), options: { vertical: t('postbit_vertical'), horizontal: t('postbit_horizontal') }, default: 'vertical' }), 191.9)

    // Widgets.
    .setting(heading('widgets'), 200)
    .setting(() => ({ setting: 'tedem-alpine.widget_stats', type: 'boolean', label: t('widget_stats_label') }), 195)

    // Pro: appearance.
    .setting(heading('appearance', true), 180)
    .setting(proHint, 179)
    .setting(() => ({ setting: 'tedem-alpine.accent', type: 'select', label: t('accent_label'), help: t('accent_help'), options: Object.fromEntries(ACCENTS.map((a) => [a, t(`accent_${a}`)])), default: 'indigo' }), 175)
    .setting(() => ({ setting: 'tedem-alpine.radius', type: 'select', label: t('radius_label'), options: Object.fromEntries(RADII.map((r) => [r, t(`radius_${r}`)])), default: 'default' }), 170)
    .setting(() => ({ setting: 'tedem-alpine.pattern', type: 'select', label: t('pattern_label'), help: t('pattern_help'), options: Object.fromEntries(PATTERNS.map((p) => [p, t(`pattern_${p}`)])), default: 'dots' }), 168)
    .setting(() => ({ setting: 'tedem-alpine.list_layout', type: 'select', label: t('list_layout_label'), options: { list: t('list_layout_list'), cards: t('list_layout_cards') }, default: 'list' }), 165)
    .setting(() => ({ setting: 'tedem-alpine.hero_cta', type: 'text', label: t('hero_cta_label'), help: t('hero_cta_help') }), 160)
    .setting(() => ({ setting: 'tedem-alpine.hero_cta_url', type: 'text', label: t('hero_cta_url_label'), placeholder: '/t/announcements' }), 159)
    .setting(() => ({ setting: 'tedem-alpine.hide_credit', type: 'boolean', label: t('hide_credit_label') }), 155)

    // Pro: announcement.
    .setting(heading('announcement', true), 150)
    .setting(() => ({ setting: 'tedem-alpine.announcement_enabled', type: 'boolean', label: t('announcement_enabled_label') }), 145)
    .setting(() => ({ setting: 'tedem-alpine.announcement_text', type: 'text', label: t('announcement_text_label'), help: t('announcement_text_help') }), 140)
    .setting(() => ({ setting: 'tedem-alpine.announcement_link', type: 'text', label: t('announcement_link_label'), placeholder: '/d/1-welcome' }), 135)
    .setting(() => ({ setting: 'tedem-alpine.announcement_style', type: 'select', label: t('announcement_style_label'), options: { primary: t('style_primary'), info: t('style_info'), success: t('style_success'), warning: t('style_warning'), danger: t('style_danger') }, default: 'primary' }), 130)

    // Pro: community features.
    .setting(heading('pro_features', true), 125)
    .setting(() => ({ setting: 'tedem-alpine.best_answer', type: 'boolean', label: t('best_answer_label'), help: t('best_answer_help') }), 124)
    .setting(() => ({ setting: 'tedem-alpine.reactions', type: 'boolean', label: t('reactions_label') }), 123)
    .setting(() => ({ setting: 'tedem-alpine.views', type: 'boolean', label: t('views_label'), help: t('views_help') }), 122)
    .setting(() => ({ setting: 'tedem-alpine.members_page', type: 'boolean', label: t('members_page_label'), help: t('members_page_help') }), 121)
    .setting(() => ({ setting: 'tedem-alpine.widget_trending', type: 'boolean', label: t('widget_trending_label') }), 120.5)
    .setting(() => ({ setting: 'tedem-alpine.levels', type: 'boolean', label: t('levels_label'), help: t('levels_help') }), 120.4)
    .setting(() => ({ setting: 'tedem-alpine.toc', type: 'boolean', label: t('toc_label'), help: t('toc_help') }), 120.3)

    // Pro: community and reading.
    .setting(heading('community', true), 120)
    .setting(() => ({ setting: 'tedem-alpine.widget_online', type: 'boolean', label: t('widget_online_label') }), 115)
    .setting(() => ({ setting: 'tedem-alpine.widget_top', type: 'boolean', label: t('widget_top_label') }), 114)
    .setting(() => ({ setting: 'tedem-alpine.widget_newest', type: 'boolean', label: t('widget_newest_label') }), 113)
    .setting(() => ({ setting: 'tedem-alpine.hover_cards', type: 'boolean', label: t('hover_cards_label'), help: t('hover_cards_help') }), 110)
    .setting(() => ({ setting: 'tedem-alpine.back_to_top', type: 'boolean', label: t('back_to_top_label') }), 105)
    .setting(() => ({ setting: 'tedem-alpine.reading_progress', type: 'boolean', label: t('reading_progress_label') }), 100)
    .permission(
      () => ({ icon: 'fas fa-circle-check', label: t('permission_best_answer'), permission: 'discussion.alpineSelectBestAnswer' }),
      'moderate',
      65
    ),
];

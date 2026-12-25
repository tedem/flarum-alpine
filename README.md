# Alpine for Flarum

![Alpine, a modern, all-in-one theme for Flarum 2: two mountains in a white speech bubble on an indigo disc, with a reply behind it and the label "For Flarum 2"](.github/assets/social-preview.png)

A modern, all-in-one theme for Flarum 2: every page redesigned, light and dark mode, a phone-friendly layout, and built-in community features. It is the sibling of [Alpine for MyBB](https://tedem.dev).

## Details

- **Flarum version:** 2.0 or newer
- **PHP version:** 8.3 or newer, with the `sodium` extension
- **Languages:** English and Turkish

## Why Alpine

Flarum is fast and simple, and a new forum looks like every other one. Alpine keeps the first part and changes the second:

- **Answers get found.** The best answer appears right under the question, and solved discussions are marked in every list (Pro).
- **Members take part.** Reactions, levels, and profile cards give quiet readers an easy first step and regulars some recognition (Pro).
- **Posts are easier to read.** An author column, callout blocks, code copying, and related discussions come with every edition.
- **Phones come first.** Home, tags, and a new post sit in a bottom tab bar, and each page is laid out for a small screen.
- **Your data stays yours.** No tracking and no license server; a Pro key is checked on your own server. Disable Alpine, and you're back to standard Flarum.

## Before and after

The same forum, the same posts, the same moment. Only the theme is different.

<table>
  <tr>
    <td align="center" valign="top"><img src=".github/assets/screenshots/home-flarum.jpg" alt="The home page in standard Flarum: a plain list of discussions"><br><sub>Flarum</sub></td>
    <td align="center" valign="top"><img src=".github/assets/screenshots/home-pro.jpg" alt="The home page with Alpine: a hero, discussion cards with excerpts, and reply and view counts"><br><sub>Alpine Pro</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src=".github/assets/screenshots/thread-flarum.jpg" alt="A discussion in standard Flarum: replies in one plain column"><br><sub>Flarum</sub></td>
    <td align="center" valign="top"><img src=".github/assets/screenshots/thread-pro.jpg" alt="A discussion with Alpine: the author beside each post and the best answer under the question"><br><sub>Alpine Pro</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src=".github/assets/screenshots/tags-flarum.jpg" alt="The tags page in standard Flarum: solid blocks of color"><br><sub>Flarum</sub></td>
    <td align="center" valign="top"><img src=".github/assets/screenshots/tags-free.jpg" alt="The tags page with Alpine: a card for each tag with its icon and latest discussion"><br><sub>Alpine Free</sub></td>
  </tr>
</table>

## Screenshots

<table>
  <tr>
    <td align="center" valign="top"><img src=".github/assets/screenshots/home-free.jpg" alt="The home page in the free edition"><br><sub>Home page, Free</sub></td>
    <td align="center" valign="top"><img src=".github/assets/screenshots/home-dark.jpg" alt="The home page of Alpine Pro in dark mode, with discussion cards"><br><sub>Dark mode, Pro</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src=".github/assets/screenshots/guide.jpg" alt="A long post with tip and warning blocks, reactions, and a table of contents"><br><sub>A long post, Pro</sub></td>
    <td align="center" valign="top"><img src=".github/assets/screenshots/phone-dark.jpg" alt="The discussion list on a phone in dark mode, with the bottom tab bar" width="220"><br><sub>Phone, Free</sub></td>
  </tr>
</table>

## Editions

Alpine is free. **Pro** adds features and is unlocked with a license key in **Admin → Alpine**.

| Feature | Free | Pro |
| --- | :---: | :---: |
| The full theme, light and dark mode, phone layout with a bottom tab bar | ✓ | ✓ |
| Navigation bar, footer with links and social profiles, legal pages, cookie consent | ✓ | ✓ |
| Author column beside posts ("post bit"), or the author in the post header | ✓ | ✓ |
| Share menu, code block copy button, image viewer | ✓ | ✓ |
| Recent replies under the discussion list, related discussions under a discussion | ✓ | ✓ |
| Drafts saved in the browser, spoiler and callout blocks, keyboard shortcuts | ✓ | ✓ |
| Statistics and tags widgets in the sidebar | ✓ | ✓ |
| Accent colors, corner rounding, and header patterns |  | ✓ |
| Announcement bar and a homepage hero with a call to action |  | ✓ |
| Card layout for the discussion list |  | ✓ |
| Reactions, best answer, view counts |  | ✓ |
| Members page, member levels, profile hover cards |  | ✓ |
| Table of contents, back-to-top button, reading progress |  | ✓ |
| Trending, online, top, and newest members widgets |  | ✓ |
| Hide the "Theme by" credit in the footer |  | ✓ |

## Installation

```bash
composer require tedem/flarum-alpine
php flarum migrate
php flarum cache:clear
```

Then enable **Alpine** in the admin panel under **Themes**. To unlock Pro, paste your license key in **Admin → Alpine → License key**.

## Updating

```bash
composer update tedem/flarum-alpine
php flarum migrate
php flarum cache:clear
```

Alpine is in active development: Fixes, new features, and compatibility with new Flarum versions arrive as normal Composer updates. Every change is in the [changelog](CHANGELOG.md), and ideas are welcome on [Discord](https://discord.gg/mqz69yKKhY).

A Pro key includes updates for a period, usually one year. After that, the versions you received keep working with Pro; renew only if you want newer ones.

## Uninstalling

Disable Alpine in the admin panel, then:

```bash
php flarum migrate:reset --extension tedem-alpine
composer remove tedem/flarum-alpine
```

`migrate:reset` removes the theme's tables and columns (reactions, view counts, and best answers). Skip it to keep that data.

## Blocks

Alpine adds four blocks to the editor's **Insert block** menu. They work in any post:

```text
[spoiler]Hidden text[/spoiler]
[spoiler=Ending]Hidden text with a title[/spoiler]
[note]Something worth knowing.[/note]
[tip]A helpful suggestion.[/tip]
[warning]Something to be careful about.[/warning]
```

When FriendsOfFlarum Spoilers is enabled, Alpine leaves `[spoiler]` to it.

## Customization

Every color and size is a CSS custom property, so you can change the theme from **Admin → Appearance → Custom Styles** without a rebuild:

```css
:root {
  --alpine-page-gap: 32px; /* space under the header and above the footer */
  --alpine-gap: 12px;      /* space between blocks */
}
```

## License

Alpine is free to use on your own forums, and Pro is licensed per domain; it isn't open source and may not be redistributed. See [LICENSE.md](LICENSE.md). The Barlow font is under the SIL Open Font License (`assets/fonts/LICENSE-Barlow.txt`).

## Versioning

I use [SemVer](https://semver.org/) for versioning.

## Authors

- **Medet Erdal** - _Initial work_ - [tedem](https://github.com/tedem)

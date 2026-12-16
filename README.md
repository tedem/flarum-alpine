# Alpine for Flarum

A modern, all-in-one theme for Flarum 2: every page redesigned, light and dark mode, a phone-friendly layout and built-in community features. It is the sibling of [Alpine for MyBB](https://tedem.dev).

## Details

- **Version:** 1.0.0
- **Flarum Version:** 2.0 or newer
- **PHP Version:** 8.3 or newer, with the `sodium` extension
- **Languages:** English and Turkish.

## Editions

Alpine is free. **Pro** adds features and is unlocked with a license key in Admin → Alpine.

| Feature | Free | Pro |
| --- | :---: | :---: |
| The full theme, light and dark mode, phone layout with a bottom tab bar | ✓ | ✓ |
| Navigation bar, footer with links and social profiles, legal pages, cookie consent | ✓ | ✓ |
| Author column beside posts ("post bit"), or the author in the post header | ✓ | ✓ |
| Share menu, code block copy button, image viewer | ✓ | ✓ |
| Recent replies under the discussion list, related discussions under a discussion | ✓ | ✓ |
| Drafts saved in the browser, spoiler and callout blocks, keyboard shortcuts | ✓ | ✓ |
| Statistics and tags widgets in the sidebar | ✓ | ✓ |
| Accent colors, corner rounding and header patterns |  | ✓ |
| Announcement bar and a homepage hero with a call to action |  | ✓ |
| Card layout for the discussion list |  | ✓ |
| Reactions, best answer, view counts |  | ✓ |
| Members page, member levels, profile hover cards |  | ✓ |
| Table of contents, back-to-top button, reading progress |  | ✓ |
| Trending, online, top and newest members widgets |  | ✓ |
| Hide the "Theme by" credit in the footer |  | ✓ |

## Installation

```bash
composer require tedem/flarum-alpine
php flarum migrate
php flarum cache:clear
```

Then enable **Alpine** in the admin panel under Themes. To unlock Pro, paste your license key in Admin → Alpine → License key.

## Updating

```bash
composer update tedem/flarum-alpine
php flarum migrate
php flarum cache:clear
```

## Uninstalling

Disable Alpine in the admin panel, then:

```bash
php flarum migrate:reset --extension tedem-alpine
composer remove tedem/flarum-alpine
```

`migrate:reset` removes the theme's tables and columns (reactions, view counts and best answers). Skip it to keep that data.

## Blocks

Alpine adds four blocks to the editor's "Insert block" menu. They work in any post:

```text
[spoiler]Hidden text[/spoiler]
[spoiler=Ending]Hidden text with a title[/spoiler]
[note]Something worth knowing.[/note]
[tip]A helpful suggestion.[/tip]
[warning]Something to be careful about.[/warning]
```

When FriendsOfFlarum Spoilers is enabled, Alpine leaves `[spoiler]` to it.

## Customization

Every color and size is a CSS custom property, so you can change the theme from Admin → Appearance → Custom Styles without a rebuild:

```css
:root {
  --alpine-page-gap: 32px; /* space under the header and above the footer */
  --alpine-gap: 12px;      /* space between blocks */
}
```

## License

Alpine is free to use on your own forums, and Pro is licensed per domain; it is not open source and may not be redistributed. See [LICENSE.md](LICENSE.md). The Barlow font is under the SIL Open Font License (`assets/fonts/LICENSE-Barlow.txt`).

## Versioning

I use [SemVer](https://semver.org/) for versioning.

## Authors

- **Medet Erdal** - _Initial work_ - [tedem](https://github.com/tedem)

# Alpine for Flarum 2: the same Flarum, a forum people want to stay in

_Attach `cards/en/01-home.jpg` first, then 02, 03, and 04._

---

I like Flarum because it's fast and stays out of the way. But put two new Flarum forums side by side, and it's hard to tell which is which, and the things members ask for first are all separate extensions to find, match, and keep updated.

**Alpine** is my answer: one theme that redesigns every page of Flarum 2 and brings those features with it, in one design. Your discussions, members, and settings stay where they are.

## From this to that

| | Flarum | With Alpine |
| --- | --- | --- |
| **Home page** | A list of titles | Excerpts, participants, statistics, and popular tags |
| **Discussion** | Replies in one column | The author beside each post, related discussions, sharing |
| **Questions** | Read everything to find the answer | The best answer, right under the question (Pro) |
| **Saying thanks** | Like, or write a reply | Six reactions (Pro) |
| **Tags** | Blocks of color | Cards with an icon and the latest discussion |
| **Phone** | The same page, narrower | A bottom tab bar and layouts made for thumbs |

## Free is the whole theme

Not a trial: every page in light and dark mode, the phone layout, navigation bar and footer, legal pages and cookie consent, drafts, callout and spoiler blocks, related discussions, code copying, an image viewer, search tags with a sitemap, and keyboard shortcuts. English and Turkish.

## Pro adds your community and your brand

Best answers, reactions, view counts, member levels, profile cards, a members page, eight accent colors, an announcement bar, a homepage call to action, a table of contents, and more sidebar cards. One license per domain, and the versions you receive are yours to keep using.

## 1.0 is the start

Alpine is in active development. Fixes, new features, and compatibility with new Flarum versions arrive as normal Composer updates, and every change is in the public changelog. What your forum is missing is the best input I can get, so please tell me.

## Install

```bash
composer require tedem/flarum-alpine
php flarum cache:clear
```

Enable **Alpine** in the admin panel under **Themes**. It needs Flarum 2.0+ and PHP 8.3+ with `sodium`.

Alpine is free to use but not open source; the license is in the repository. There is no tracking, and Pro keys are checked on your own server.

- Code, changelog, and license: https://github.com/tedem/flarum-alpine
- Questions and ideas: https://discord.gg/mqz69yKKhY

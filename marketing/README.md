# Marketing kit

Everything needed to present Alpine for Flarum, in English and Turkish. This folder is not part of the Composer package.

| Folder | What it is |
| --- | --- |
| `landing/` | The website: `index.html` (English) and `tr.html` (Turkish). Served at `tedem.dev/showcase/alpine/flarum/`. |
| `cards/en`, `cards/tr` | 12 pictures for posts and shop listings, 2400 × 1350 |
| `copy/announcement.*.md` | The launch post for the Flarum community, Discord and your own site |
| `copy/social.md` | Taglines, shop descriptions, and a post for each card |
| `src/` | The words (`content.mjs`) and the scripts that build the pages and the cards |

## Changing something

All words, links and the Pro price are in `src/content.mjs`. Then:

```bash
node marketing/src/build.mjs
node marketing/src/cards.mjs
```

The second one also renews the README banner and the social preview, and needs macOS with Google Chrome.

## Before launch

1. Set `price` and `links.buy` in `src/content.mjs`. Until then no price is shown and "Get Pro" opens an email.
2. Copy `landing/` to `public/showcase/alpine/flarum/` in the tedem.dev project. Its address is `site` in `src/content.mjs`. The MyBB page is beside it, in `alpine/mybb/`; each links to the other at the top.
3. Upload `.github/assets/social-preview.png` in the repository's settings on GitHub.

## What we say

- **One sentence:** The same Flarum. A forum people want to stay in.
- **Show, then tell.** Lead with the before and after (cards 01 to 03).
- **Name the edition.** A picture of a Pro feature says Pro.
- **No promises about dates.** We say Alpine is actively developed and point to the changelog, never when a feature will arrive.
- **No invented numbers, reviews or customers.** The community in the pictures is a sample; say so when asked.

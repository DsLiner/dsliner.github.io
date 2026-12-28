# Editing the DsLiner portfolio

**English** · [한국어](editing.ko.md) · [README](../README.md) · [Website](https://dsliner.github.io/)

This public repository contains a curated portfolio. The site displays the projects and publications you list in [content.json](../content.json). It never imports a list of GitHub repositories. Commit only material intended for public access.

## Where to edit

| To change | Edit |
| --- | --- |
| Profile, navigation, labels and project copy | [English](../locales/en.json) and [Korean](../locales/ko.json) · edit `intro` for the profile |
| DiskFerry page and README copy | The `disk` and `readme` sections of each locale file |
| Project order, destinations and bibliography | `projects` and `publications` in [content.json](../content.json) |
| Page generation and shared layout | [render.mjs](../render.mjs), [assets/site.css](../assets/site.css) and [diskferry/assets/home.css](../diskferry/assets/home.css) |
| These guides | Edit [editing.md](editing.md) and [editing.ko.md](editing.ko.md) by hand |

Keep the same keys and array order in both files. Preserve the placeholders `{content}`, `{locale}`, `{build}` and `{main}` in translations.

## Regenerate and publish

1. Run `node render.mjs` from the repository root using Node.js 18 or later. No extra packages or API keys are needed.
2. Check the [English homepage](https://dsliner.github.io/), [DiskFerry page](https://dsliner.github.io/diskferry/) and [README.md](../README.md), then the [Korean homepage](https://dsliner.github.io/ko/), [DiskFerry page](https://dsliner.github.io/diskferry/ko/) and [README.ko.md](../README.ko.md). The generator overwrites these files on each run.
3. Test language switching, project links, [publication filters](https://dsliner.github.io/#publications) and the legacy briefing links below. Check both narrow and wide layouts.
4. Commit the inputs, generated HTML, generated READMEs and any new assets together. GitHub Pages serves the static files on `main` without a server-side build.

## Add a project

Copy an entry in `projects` and change `name`, `folder`, `description` and the optional `status`. Cards appear in array order.

| Text format | Example | Use |
| --- | --- | --- |
| Literal | `"DiskFerry"` | Same text in both languages |
| Language map | `{"en":"Example","ko":"예시"}` | English is the fallback if Korean is missing |
| Translation key | `{"message":"diskText"}` | Reads the matching field from each locale file |

- Use lowercase letters, digits and hyphens for the folder name. Start with a letter or digit. Add 1120 × 904 WebP images under the project folder. English uses `assets/card-en.webp` and Korean uses `assets/card-ko.webp`.
- For an external service, provide HTTPS destinations in `url.en` and `url.ko`. For a local project, omit `url` and put the English page in `index.html` and the Korean page in `ko/index.html` inside the project folder.
- For a custom card color, add a class matching the folder name to [assets/site.css](../assets/site.css). When there are at least two cards, they sit side by side if space allows.

The AI Research Briefing card opens the live reader directly in [English](https://research-briefing-papers.dsliner.chatgpt.site/?lang=en) or [Korean](https://research-briefing-papers.dsliner.chatgpt.site/?lang=ko). Keep `/ai-briefing/`, `/ai-briefing/ko/` and `/ai-briefing/preview/` as redirects for old bookmarks. The hosted service maintains the articles and figures.

## Add a publication

- Copy a record of the same `type` in `publications`. Use `journal`, `conference`, `poster` or `thesis`. Set `year` to the publication year as a number. Years appear newest first, with array order preserved within each year.
- Follow the published record for `title`, `authors` and `venue`, including volume, issue and pages. Separate authors with a comma and a space. If the first several authors share equal credit, set `equal` to their count. If there is no official English title, retain the original title and optionally add an English rendering in `translation`.
- Include at least one source. Use `doi` for the identifier alone, `pdf` for a public full-text URL, or `url` plus `source` for a bibliographic URL and its label. Use HTTPS for links. List a preprint and its published version only once.
- The renderer groups years, counts publication types and highlights the author’s name. The **Ph.D.** link beside the profile name uses the [2024 dissertation](https://kau.dcollection.net/srch/srchDetail/200000746083) in the bibliography. Verify that link after editing the record.

## Stable URLs and assets

- `render.mjs` also generates redirects for retired language URLs. Old homepage and DiskFerry bookmarks open their respective English pages.
- Google Play Console uses [the privacy policy](https://dsliner.github.io/diskferry/privacy.html) and [the terms of service](https://dsliner.github.io/diskferry/terms.html). Preserve both URLs. These bilingual files are maintained separately from the generated pages.
- DiskFerry screenshots come from the app repository’s `ScreensTest` UI tests. They show the real app with sample filenames.
- The site self-hosts [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/releases/tag/v1.3.9) under the [SIL Open Font License 1.1](../assets/pretendard-OFL.txt). Maintain the shared font declaration in [assets/pretendard.css](../assets/pretendard.css).

## Search and subscriptions

- Run `node render.mjs` and commit the refreshed [sitemap](../sitemap.xml), [robots.txt](../robots.txt), [English](../rss.xml) and [Korean](../rss.ko.xml) publication feeds alongside both home pages. Each item points to a citation on this site. Records with only a year omit the optional publication date.
- Edit each locale to update search titles, descriptions, social card alternatives and topic names. Topic guides and the briefing feed link to the live AI Research Briefing site. The sitemap includes the portfolio and DiskFerry canonical URLs and skips redirects.
- The checked-in cards are `assets/profile-{en,ko}.png`. Only when revising these cards, run `node render-cards.cjs` with Playwright and Chromium installed. Set `CHROMIUM_PATH` to use an existing executable. Review both cards, then run `node render.mjs` to refresh the image versions.
- Add only issued public ownership tags to the optional top-level `searchVerification` object in [content.json](../content.json), keyed by `google-site-verification`, `naver-site-verification` or `msvalidate.01`. Keep credentials, cookies and private tokens out of this repository. The public IndexNow verification file at the site root identifies the host.

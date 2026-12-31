# Editing the DsLiner portfolio

**English** · [한국어](editing.ko.md) · [README](../README.md) · [Website](https://dsliner.github.io/)

The site and [GitHub profile](https://github.com/DsLiner) share the projects and publications in [content.json](../content.json). Commit only material intended for public access.

## Where to edit

| To change | Edit |
| --- | --- |
| Profile, navigation, labels and project copy | [English](../locales/en.json) and [Korean](../locales/ko.json) · edit `intro` for the profile |
| DiskCargo page and README copy | The `disk` and `readme` sections of each locale file |
| Patents and software copyrights | `intellectualProperty` in [content.json](../content.json) |
| Project order, destinations and bibliography | `projects` and `publications` in [content.json](../content.json) |
| Page generation and shared layout | [render.mjs](../render.mjs), [assets/site.css](../assets/site.css) and [diskcargo/assets/home.css](../diskcargo/assets/home.css) |
| These guides | Edit [editing.md](editing.md) and [editing.ko.md](editing.ko.md) by hand |

Keep the same keys and array order in both files. Preserve the placeholders `{content}`, `{locale}`, `{build}` and `{main}` in translations.

## Regenerate and publish

1. Run `node render.mjs` from the repository root using Node.js 18 or later. No extra packages or API keys are needed.
2. Check the [English homepage](https://dsliner.github.io/), [DiskCargo page](https://dsliner.github.io/diskcargo/) and [README.md](../README.md), then the [Korean homepage](https://dsliner.github.io/ko/), [DiskCargo page](https://dsliner.github.io/diskcargo/ko/) and [README.ko.md](../README.ko.md). The generator overwrites these files on each run.
3. Test language switching, project links, [publication filters](https://dsliner.github.io/#publications) and the legacy briefing links below. Check both narrow and wide layouts.
4. Commit the inputs, generated HTML, generated READMEs and any new assets together. GitHub Pages serves the static files on `main` without a server-side build.

## Sync newly public projects

The regular refresh runs [sync-projects.mjs](../sync-projects.mjs) against the public repositories owned by DsLiner. It skips the 24 IDs already public at setup on December 29, 2026 (KST), forks, archived repositories and disabled repositories. An older private project can qualify when first made public.

Curated cards stay first. Managed entries use a stable `githubId`, bilingual text and a direct GitHub link. They need no image or local page. Renames keep the existing descriptions. A second public scan checks withdrawals before removing managed entries from the current list. History remains public.

1. Check the latest homepage and [profile](https://github.com/DsLiner/DsLiner) main branches. Preview changes with `node sync-projects.mjs`. Preserve the current list on errors.
2. For each addition, use the public description and README as source material for a short factual description in each language. Keep the temporary JSON outside the repository. Use the actual ID in place of the example in `{"123":{"en":"Organize research notes.","ko":"연구 노트를 정리합니다."}}`.
3. Run `node sync-projects.mjs --apply --copy ../summaries.json` to refresh and apply. Omit `--copy` when there are no additions. Run `node --test sync-projects.test.mjs` and `node render.mjs`.
4. Preview both [profile READMEs](https://github.com/DsLiner/DsLiner/blob/main/MAINTAINING.md) from the same data. Check order, links, images, publications and sitemaps. Publish only changed project and intellectual property records, localized homepage HTML and READMEs. Then update the profile READMEs from the published homepage data. Respect manual edits, verify both public versions and reconcile any incomplete updates on the next run.

## Maintain patents and software copyrights

Edit both languages under `intellectualProperty` in [content.json](../content.json). Keep [these records](https://dsliner.github.io/#ip) separate from paper counts and publication feeds.

1. During project sync, check public patent documents and the Korean copyright registry for new records and changes. Only publish records that explicitly name Hyun-geun Kim (김현근) as an inventor, author or contributor to that specific work. Match the affiliation, co-inventors and subject to rule out namesakes. Hold unverified entries. Keep unpublished filings, internal evidence, contact details and addresses out of the repository.
2. Key `patents` by Korean application number (`application`). Distinguish publication (`publication`, `published`), a decision to grant (`decision`) and registration (`grant`, `registered`). Transcribe the official list of inventors in order under `inventors`. Recheck it against the grant and update the same item when registration is confirmed. Group overseas publications in `family`. These events do not establish current validity.
3. Deduplicate `software` by registration `number`. Require the work’s named author or contributor list (`contributors`) and the public source for those credits (`creditUrl`). Separate the copyright holder at registration (`owner`) from the contribution (`role`). A company registration, team membership, project reporting or submitting evidence alone does not establish credit. Keep the array empty when no programs qualify. Both pages hide the section and counts in this case.
   - Search the [Korean copyright registry](https://www.cros.or.kr/) by the author's name 김현근 as well as by organization. Check the detailed registration event, author list and any cancellations or re-registrations. Exclude cancelled entries from the count.
   - For confirmed joint authorship, set `creditType` to `coauthor`, transcribe `contributors` in the order shown on the detailed record and use its public link as `creditUrl`. Filing a registration or participating in the project is insufficient to establish authorship.
4. Order entries by most recent event. Write the title and technical summary in both languages. Run `node render.mjs` to check identifiers, dates and translations. Publish with project changes and verify the counts and localized links in both repositories. Preserve existing records if a lookup fails.

## Add a project

Copy an entry in `projects` and change `name`, `folder`, `description` and the optional `status`. Cards appear in array order.

| Text format | Example | Use |
| --- | --- | --- |
| Literal | `"DiskCargo"` | Same text in both languages |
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

- `render.mjs` also generates redirects for retired language URLs. Old homepage and DiskCargo bookmarks open their respective English pages.
- Edit the bilingual documents in `diskcargo/privacy.html` and `diskcargo/terms.html`. Running `node render.mjs` also serves their content at the original Google Play URLs (`/diskferry/privacy.html` and `/diskferry/terms.html`), including the `#ko` sections.
- Existing `/diskferry/` and `/diskferry/ko/` links open the new page in the same language, preserving the query and fragment.
- DiskCargo screenshots come from the app repository’s `ScreensTest` UI tests. They show the real app with sample filenames.
- The site self-hosts [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/releases/tag/v1.3.9) under the [SIL Open Font License 1.1](../assets/pretendard-OFL.txt). Maintain the shared font declaration in [assets/pretendard.css](../assets/pretendard.css).

## Search and subscriptions

- Run `node render.mjs` and commit the refreshed [sitemap](../sitemap.xml), [robots.txt](../robots.txt), [English](../rss.xml) and [Korean](../rss.ko.xml) publication feeds alongside both home pages. Each item points to a citation on this site. Records with only a year omit the optional publication date.
- Edit each locale to update search titles, descriptions, social card alternatives and topic names. Topic guides and the briefing feed link to the live AI Research Briefing site. The sitemap includes the portfolio and DiskCargo canonical URLs and skips redirects.
- The checked-in cards are `assets/profile-{en,ko}.png`. Only when revising these cards, run `node render-cards.cjs` with Playwright and Chromium installed. Set `CHROMIUM_PATH` to use an existing executable. Review both cards, then run `node render.mjs` to refresh the image versions.
- Add only issued public ownership tags to the optional top-level `searchVerification` object in [content.json](../content.json), keyed by `google-site-verification`, `naver-site-verification` or `msvalidate.01`. Keep credentials, cookies and private tokens out of this repository. The public IndexNow verification file at the site root identifies the host.

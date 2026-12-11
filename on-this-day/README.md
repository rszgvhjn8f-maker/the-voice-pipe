# Voice Pipe — On This Day | deployment package

## Upload

Create `on-this-day` at the website root, and upload **index.html** and **events.json** into that directory. The calendar URL should then be `https://voicepipe.ca/on-this-day/`.

**Do not upload** `teaser-snippet.html` as a standalone public page. It is an integration snippet to paste into the existing main landing page and Book of Remembrance index HTML after the calendar has passed live testing. The snippet uses `/on-this-day/events.json` and links to `/on-this-day/`.

## Live smoke test

1. Open `/on-this-day/` and confirm the featured record and date load; verify no error in the browser console.
2. Select January 16: McNab should appear. Select March 31: Algonquin and Sioux should appear. Select August 2: Skeena memorial should appear. Select February 29 using leap year 2028.
3. Use Previous / Next / Today, date picker, category and collection filters. Check dates with no records.
4. Follow a Book of Remembrance profile link. Existing site routing must support `/book-of-remembrance/profiles/NNN.html`; this package does not contain those profiles.
5. Test on phone and desktop, including nav menus and footer disclaimer.
6. Paste the teaser snippet into a test copy of the landing page and Book of Remembrance index; confirm it loads the same daily event and links to the calendar.
7. Check date rollover using Calgary local time; the calendar refreshes within one minute of midnight if left open. The teaser updates on page load (refresh its parent page after midnight).

## Technical notes

- Static files only; no build process, server application or API keys.
- `index.html` retains the approved v04 design, styles and images, with the embedded older JSON replaced by `fetch('./events.json')`.
- The existing numerical priority field (lower numbers first) is preserved as the initial feature-selection rule. It has **not** been reclassified to a new four-tier editorial system.
- Both page and teaser use `America/Edmonton` (Calgary local time).
- The site must serve JSON over HTTPS; do not test by double-clicking the HTML file (`file://`), because browsers block fetch of local JSON.
- The published dataset retains the approved 2 August 2006 Skeena entry.
- External Book of Remembrance links are not verified by this offline package.
- For changes, edit `events.json` and upload the replacement; page code usually does not need modification.

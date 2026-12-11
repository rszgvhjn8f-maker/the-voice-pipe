# Voice Pipe — On This Day: graphic integration package

## Upload to GitHub

In the repository root `on-this-day/` directory, replace `index.html` and `events.json`, and create `graphics/` with all five `.webp` files. Commit all seven files together.

**Do not upload the ZIP itself.** The full directory structure in the ZIP can be copied into the existing site.

## Main landing page integration

After confirming the calendar thumbnails work, copy the contents of `teaser-snippet.html` into the main landing page HTML where the On This Day card belongs. Do not add this to the Book of Remembrance index. The teaser reads the same JSON and shows the graphic assigned to the featured event.

## Tests

- Open `/on-this-day/` and choose 31 March; verify different event images and the HMCS Algonquin entry.
- Choose 16 January; verify McNab's sailor graphic and Book of Remembrance link.
- Choose 11 December; verify the Voice Pipe launch record and crest.
- Confirm all images load on mobile.
- Check the browser developer console for missing graphics/JSON errors.

The Victoria Cross special graphic is intentionally deferred. The source database is v1.4.11 (767 records). No historical text, dates, priority or links were changed.

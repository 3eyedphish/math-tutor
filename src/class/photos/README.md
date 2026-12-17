# Nature's Numbers photos

Photos for the classroom board's 🌻 Nature's Numbers (Count nature's spirals, How to count
spirals, Spirals in nature photos) and the Thinking Lab's Nature's Numbers station.
Adding one is a data-only change: no React code.

## Add a photo

1. Drop the original into `inbox/` (any size, JPG or PNG).
2. Shrink it into `img/` (needs Python with Pillow):
   ```bash
   python3 tools/photos.py src/class/photos/inbox/my-photo.png my-photo-id
   ```
   Add `--crop 0,0,1,0.9` (left, top, right, bottom as fractions) to trim a watermark strip or a
   label, or `--size 400` if it comes out over 45 KB.
3. Add one entry to `PHOTOS` in `photos.js` with the same id: `title`, `where` (`count`, `howto`
   or `gallery`), an optional fill-in `count: { n, what }`, an optional `ask` + `answer`, an
   optional `lab` question, and always `credit`, `source`, `license` and `free`.
4. Add a row to `CREDITS.md`.
5. `npm test` checks the entry (file exists, ≤ 60 KB, fields filled in, listed in CREDITS.md) and
   `npm run build` builds it in. Open a PR; merging deploys.

## Licenses

Prefer CC0 or public-domain pictures (Wikimedia Commons: filter by license). For anything else,
set `free: null` (not checked) or `free: false` (known not free), and `show: false` keeps a photo
out of the app entirely. Never add a stock-site preview with a watermark.

`inbox/` is just a drop folder: the build only reads `img/` and `photos.js`.

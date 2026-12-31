# New Year page

One static page, no build step. Open `index.html` through any web server.

- `js/content.js`: photos, captions and the letter. Edit this file to change the words.
- `photos/`: the pictures named in `content.js`. They are git-ignored while this repository is public.
- `js/rose.js` and `js/fireworks.js`: the two animated scenes. `js/glow.js` is the drawing helper they share.

To see the page as it looks after midnight, add `?now=2027-01-01T00:00:00+05:30` to the address.

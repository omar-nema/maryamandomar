# Maryam & Omar — wedding site

Plain HTML, CSS and JavaScript. No build step, nothing to install.

Run it locally:

    python3 serve.py

then open http://localhost:8000 (it always sends the latest files, so edits show up on refresh)

## Files

- `index.html` — all the words on the site. Search for PLACEHOLDER to find text that still needs real details.
- `styles.css` — the look.
- `script.js` — print button, RSVP form, and the heart game.
- `serve.py` — the tiny local server.
- `wedding.ics` — the "Add to calendar" file. Edit it if the date or time changes.
- `photos/` — the three photo-frame pictures (portrait, knicks, lights). Replace a file, or change its `src` in `index.html`.

RSVP replies are only saved in each guest's own browser for now.

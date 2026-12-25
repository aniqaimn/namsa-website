# NAMSA website

The website of the National Assembly of Malaysian Students in the United States of America.
It is plain HTML, CSS and JavaScript, so any web host can serve it. Open `index.html` to view it.

| Where | What |
|---|---|
| `content.js` | Links, events, FAQs, team, MASA chapters and partners. Edit text here. |
| `assets/` | Photos, logos, posters, documents and videos |
| `_source/` | Page text and the shared menu and footer. After editing, run `python3 _source/build.py`. |

This is a review version. Search engines are asked not to list it: remove the `robots` line
in `_source/layout.html` and rebuild when the site goes live.

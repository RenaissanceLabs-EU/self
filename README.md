# Renaissance Labs · Self

A static site that teaches the field of psychology and helps a person heal and grow.

- `data/` content as JSON, one file per page (schema and voice rules in `AUTHORING.md`)
- `site/` stylesheet and script (loop figure, practice tools, notebook, search)
- `tools/check.py` validates content; `tools/build.py` writes the site to `docs/`
- Preview: `python3 -m http.server 8819 --directory docs`

Nothing a visitor writes leaves their browser: the practice tools use localStorage only.
The text was drafted with a language model and is under clinical review; see the About page.

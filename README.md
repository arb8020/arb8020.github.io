# chiraag balu

Jekyll builds the public site in `_site/`. Run `bundle install` once, then `bundle exec jekyll build --safe` or `bundle exec jekyll serve --port 4177`.

## Editing

- Choose each row’s posts and research notes by slug in `_data/shelves.yml`. External cards live in `_data/cards.yml`, with game screenshots in `assets/games/`. Each carousel opens newest first by `date` (or `added` for impressions). Ties are alphabetical by title.
- The full index at `/archive/` lists writing and research automatically. The games section uses the games on the homepage.
- Add an impression in `_reviews/` using [Discovery Fiction](_reviews/discovery-fiction.md) as an example. The note appears in its category at `/impressions/` and on its own page. Set `added` to the date you added it for chronological sorting. The categories and their order live in [formats.yml](_data/formats.yml).
- For a [song](_reviews/hate-me-ellie-goulding-juice-wrld.md), include the Apple Music track URL in `source_url`, the cover URL in `artwork` and the duration in seconds in `duration`. If the original source is a video, put the track URL in `music_url` instead. Write the note in Markdown as usual.
- MathJax and X load only on pages that use them. If X changes its widget script, the embeds fall back to links until the integrity value in `_layouts/post.html` is updated.

## Local previews

Serve the arcade’s public `dist/` on port 4179 and local `dist-dev/` on port 4180 to preview both versions together. Run each site command in a separate terminal.

```sh
bundle exec jekyll serve --host 127.0.0.1 --port 4177 --config _config.yml,_config.local.yml
bundle exec jekyll serve --host 127.0.0.1 --port 4178 --config _config.yml,_config.dev.yml
```

Only the second build includes `/drafts/`, the posts in `_draft-posts/` and the soundscape. It writes to `_preview/`. The soundscape needs a local proxy. New drafts are ignored by Git. Existing tracked drafts remain visible in the public repository and its history. Only publish `_site/` built with the default config.

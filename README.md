# chiraag balu

Jekyll builds the public site in `_site/`. Run `bundle install` once, then `bundle exec jekyll build --safe` or `bundle exec jekyll serve --port 4177`.

## Editing

- Arrange existing posts and research notes by slug in `_data/shelves.yml`. The homepage uses each piece’s rendered content. External cards live in `_data/cards.yml`, with game screenshots in `assets/games/`.
- The full index at `/archive/` lists writing and research automatically. The games section uses the games on the homepage.
- Add an impression in `_reviews/` using [Discovery Fiction](_reviews/discovery-fiction.md) as an example. Use a category of `article`, `book`, `video`, `game`, `song`, `anime` or `movie`. The source link and your note have separate destinations.
- MathJax and X load only on pages that use them. If X changes its widget script, the embeds fall back to links until the integrity value in `_layouts/post.html` is updated.

## Local previews

Serve the arcade’s public `dist/` on port 4179 and local `dist-dev/` on port 4180 to preview both versions together. Run each site command in a separate terminal.

```sh
bundle exec jekyll serve --host 127.0.0.1 --port 4177 --config _config.yml,_config.local.yml
bundle exec jekyll serve --host 127.0.0.1 --port 4178 --config _config.yml,_config.dev.yml
```

Only the second build includes `/drafts/`, the posts in `_draft-posts/` and the soundscape. It writes to `_preview/`. The soundscape needs a local proxy. New drafts are ignored by Git. Existing tracked drafts remain visible in the public repository and its history. Only publish `_site/` built with the default config.

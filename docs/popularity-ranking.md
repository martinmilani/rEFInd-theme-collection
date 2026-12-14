# Popularity ranking

The "Popular" badges and filter rank themes over the last 90 days of Google Analytics data: the visitors of each theme's preview page, plus 5 for every visitor who copied an install command there (the `copy_install_command` event). Before each build, `scripts/fetch-popularity.mjs` refreshes `src/data/popularity.json`. If GA credentials are missing or the request fails, it keeps the committed snapshot, so the build never breaks. A Netlify scheduled function (`netlify/functions/weekly-rebuild.mts`) rebuilds the site weekly so the ranking stays current.

One-time setup:

1. **Google Cloud:** create a project (or reuse one), enable the **Google Analytics Data API**, create a service account and download a JSON key for it.
2. **Google Analytics:** go to Admin → Property access management and add the service account's email as a **Viewer**.
3. **Netlify:** create a build hook for the `main` branch (Site configuration → Build & deploy → Build hooks), then add these environment variables:
   - `GA_PROPERTY_ID`: `226481728`
   - `GA_SERVICE_ACCOUNT_KEY`: the full contents of the JSON key
   - `BUILD_HOOK_URL`: the build hook URL

The next deploy log should then show `[popularity] wrote … themes from the last 90 days`.

## Search and filter analytics

The gallery sends two GA events: `search` (`search_term`, `results_count`) and `select_filter` (`filter_name`). To report on them, register them once in GA under Admin → Custom definitions:

- `filter_name`: an event-scoped custom dimension
- `results_count`: a custom metric

Searches with `results_count = 0` show what visitors look for and can't find.

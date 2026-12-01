# The State of AI for Social Good

Static site hosted on **GitHub Pages** (`https://oangelang.github.io/state-ai-social-good/`).

## Static Data Tables

All content previously stored in Supabase is now stored directly as JSON in `data/` so the site never loses data when a hosted database pauses:

- `data/domains.json` — Domain metadata & SDG mappings (8 domains)
- `data/domain_panel_items.json` — Field intelligence items ("What's been tried", "Honest cautions", "Open questions") (82 items)
- `data/organizations.json` — Organizations mapped by domain and evidence tier (30 orgs)
- `data/ecosystem.json` — Funders, conveners, field-builders, governance, and VCs (29 entries)
- `data/resources.json` — Featured reports, research, newsletters, podcasts, and communities (22 resources)
- `data/events.json` — Field events and NYC Hub meetups (7 events)
- `data/news.json` — News archive

To add or edit entries, edit the corresponding JSON file in `data/` and commit to `main` — GitHub Pages updates automatically.

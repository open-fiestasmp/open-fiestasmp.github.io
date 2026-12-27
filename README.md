# Fiesta SMP Official Website

Official website for **Fiesta SMP**, a regular, regulated Minecraft survival server. Griefing, raiding, and stealing are prohibited; PvP is by consent; claims and trust lists must be respected; fair-play rules apply to players and staff. The current shop and bank remain in place while a physical-diamond and barter economy is planned.

Documentation and player web portal featuring 2009 Microsoft Aero styling, calendar agenda, player-attributed gallery, support ticket forms, and Hugo Markdown news system.

## Pages

- **[Home](https://fiestamc.neocities.org/)** (`index.html` / `home.html`): Server connection specs, live status pill, screenshot, broadcast calendar, and footer links.
- **[News & Updates](https://fiestamc.neocities.org/news/)** (`news/index.html` / `news.html`): Hugo-powered bulletins feed with tag filters, search, and Markdown article pages.
- **[Terms](https://fiestamc.neocities.org/terms.html)** (`terms.html`): Current server rules, fair-play requirements, claim and trust-list expectations, and economy information.
- **[Gallery](https://fiestamc.neocities.org/gallery.html)** (`gallery.html`): In-game screenshot gallery with player skin avatar attribution.
- **[Downloads](https://fiestamc.neocities.org/downloads.html)** (`downloads.html`): Matching world snapshot releases, published server plugin binaries, and source-only server projects.
- **[Team](https://fiestamc.neocities.org/team.html)** (`team.html`): Server leaders and directors, plus a names-only thank-you list of players in confirmed retained records.
- **[Socials](https://fiestamc.neocities.org/socials.html)** (`socials.html`): Streaming platforms (Twitch, Kick, YouTube), communication channels (Mail, Discord, X), and GitHub repositories.
- **[Contact / Support](https://fiestamc.neocities.org/contactsupport.html)** (`contactsupport.html` / `support.html`): Direct mail notices, forms for ban appeals, player reports, and gallery submissions.

## Creating & Publishing News Posts with Markdown (Hugo)

News articles are written in standard Markdown and compiled with Hugo:

### 1. Create a New Post
Run Hugo's archetype generator:
```bash
hugo new content posts/my-post-title.md
```
Or simply create a new `.md` file inside `content/posts/`:
```markdown
---
title: "My Post Title"
date: 2026-11-06T15:00:00+05:30
draft: false
author: "debarkak"
summary: "A brief summary of this update for the news feed."
tags: ["Announcements", "Server"]
---

Write your Markdown post content here...
```

### 2. Build the Static Site
```bash
hugo
```
Hugo will compile your Markdown post into `news/<slug>/index.html` and update the news archive at `news/index.html`.

### 3. Publish to GitHub Pages
GitHub Pages serves the committed files from the root of the `main` branch. After running Hugo, copy `news/index.xml` to `news/rss.xml`, `rss.xml`, and `feed.xml`, then commit and push the generated files along with the source. The primary website is hosted on Neocities; keep the GitHub Pages copy in sync with it.

## Server Connection

- **Java IP**: `fiesta.debarkak.xyz`
- **Bedrock IP**: `fiesta.debarkak.xyz`
- **Platform**: Java & Bedrock Crossplay
- **Official Contact**: `fiestamg@murena.io`
- **Discord**: [discord.gg/FKZpXS4QEe](https://discord.gg/FKZpXS4QEe)

## Repository Structure

```
open-fiestasmp.github.io/
├── index.html                  # Home page
├── home.html                   # Home page alias
├── news.html                   # News redirect alias
├── terms.html                  # Terms & Rules page
├── gallery.html                # Gallery page
├── downloads.html              # World snapshots and server-side projects
├── team.html                   # Team leaders and player thank-you list
├── socials.html                # Socials & links page
├── contactsupport.html         # Contact & Support page
├── support.html                # Contact & Support alias
├── hugo.toml                   # Hugo configuration
├── content/                    # Markdown posts
│   └── posts/                  # News articles (*.md)
├── layouts/                    # Hugo Google Sites theme templates
│   ├── _default/
│   │   ├── baseof.html         # Master Google Sites shell
│   │   ├── list.html           # Taxonomy tag list template
│   │   └── single.html         # Article detail template
│   └── index.html              # News archive & search template
├── news/                       # Compiled static HTML news site
├── archetypes/                 # Hugo post template archetype
├── assets/
│   ├── css/
│   │   └── google-sites.css    # Core Google Sites stylesheet
│   ├── gallery/                # Authentic gallery images (gallery_1 to 4)
│   ├── js/
│   │   └── mobile-nav.js       # Mobile navigation & copy utility
│   └── img/
│       ├── avatars/            # Player avatars (debarkak, cbladeOfficial, kytrakton, ShadowViper4746)
│       └── server_image.png    # Authentic home server feature image
└── README.md                   # Repository documentation
```

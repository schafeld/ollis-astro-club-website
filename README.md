# Ollis Astro Club

Website of the astronomy club ("Astronomie AG") at Michaelschule in Groß Reken, Germany: news, astronomy info, games and fun for kids and everyone else who likes stars. Live at [www.ollis-astro-club.com](https://www.ollis-astro-club.com).

Built with [Nuxt 4](https://nuxt.com), Tailwind CSS and [Sanity](https://www.sanity.io) as CMS, in German and English.

## Quick start

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev              # website: http://localhost:3000
```

The website also runs without a CMS and then shows placeholder texts. To manage content, create your own free Sanity project and enter its project ID in both env files:

```bash
cp .env.example .env.local
cp studio/.env.example studio/.env.local

npm run studio:install
npm run studio           # CMS: http://localhost:3333
```

Step-by-step guide: [AI_DOCS/SANITY.md](AI_DOCS/SANITY.md).

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Website with hot reload |
| `npm run build` / `npm run start` | Production build / serve it |
| `npm run studio` | Sanity Studio with hot reload |
| `npm run studio:build` | Check that the Studio builds |
| `npm run slides -- <deck.md>` | Build a slideshow |

## Project structure

```text
app/         pages, components, layout, styles
lib/         Sanity and NASA integration
server/      API endpoints
messages/    interface texts (de, en)
studio/      Sanity Studio with the content types
docs/        slideshows
AI_DOCS/     architecture, CMS, deployment and planning docs
ollis-astro-club-next-js/   old Next.js version, for reference only
```

Deployment is described in [AI_DOCS/DEPLOYMENT.md](AI_DOCS/DEPLOYMENT.md).

## Slideshows

`docs/slideshows/` contains a small zero-dependency tool that builds single-file HTML slideshows from Markdown
(`npm run slides -- docs/slideshows/<deck>.md`) plus example decks. See
[docs/slideshows/README.md](docs/slideshows/README.md).

## Content, images & copyright policy

This is an open-source repository. To keep it freely reusable:

- **Do not commit anything copyrighted or anything that requires attribution** – no photos, graphics, fonts,
  text excerpts, logos or media under CC BY, CC BY-SA, "free with credit", agency/press licences or similar.
- **Only public-domain / CC0 material, or work you created yourself and release under this repo's licence (MIT),
  may be added.** Check the licence on the original file page – not on a search result or a re-upload.
- Referencing an image only by URL is not a loophole: it must still be public domain / CC0 here.
  The slideshow builder enforces this for slide images (it refuses anything without a clear public-domain licence).
- Downloaded copies of third-party images are local caches only (git-ignored, e.g. `docs/slideshows/media/`).
- Website content (news, pictures) lives in Sanity, not in this repo; keep it there.
- Third-party **code** dependencies stay under their own licences via npm; don't paste copied code or
  assets without a compatible licence.
- If you spot something that violates this, open an issue or remove it.

## License

The source code and original documentation in this repository are released under the [MIT License](LICENSE).
This covers the code only: the organisation's name and logo, and the website content managed in Sanity
(news, photos, texts), are not part of the MIT grant and stay with their respective owners.
Third-party dependencies keep their own licences.

# Sanity CMS

News, links, the homepage texts and the impressum are managed in [Sanity](https://www.sanity.io). Everything needed for it is in this repository:

| Part | Folder | What it does |
|---|---|---|
| Studio | `studio/` | The editing interface, including all content types (schema) |
| Website integration | `lib/sanity/` | Reads the content and hands it to the pages |

The content itself is stored in a Sanity project ("Content Lake"), not in Git. Whoever runs a copy of this website creates their own project.

```text
Studio (studio/)  ──writes──▶  Sanity project  ──GROQ queries──▶  Nuxt server  ──▶  Browser
```

The browser never talks to Sanity for content: it asks the Nuxt server (`/api/sanity/query`), which only runs the queries defined in `lib/sanity/queries.ts`. That is why the website needs **no API token and no CORS entry**, only a **public** dataset. Images are loaded directly from Sanity's CDN.

## Set up your own copy

You need Node.js (22.12 or newer) and a free Sanity account.

### 1. Create a Sanity project

In the repository root:

```bash
npx sanity@latest login
npx sanity@latest projects create "My Astro Club" --dataset=production --dataset-visibility=public
```

Or click through it at [sanity.io/manage](https://www.sanity.io/manage). Note the **project ID**. In a public dataset, everyone can read published content; drafts stay private.

### 2. Configure the website and the Studio

```bash
cp .env.example .env.local
cp studio/.env.example studio/.env.local
```

Enter the same project ID and dataset in both files:

| File | Variables |
|---|---|
| `.env.local` | `NUXT_PUBLIC_SANITY_PROJECT_ID`, `NUXT_PUBLIC_SANITY_DATASET` |
| `studio/.env.local` | `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` |

Both files are ignored by Git. The project ID and dataset name are not secret, but never put tokens into variables starting with `NUXT_PUBLIC_` or `SANITY_STUDIO_`: they end up in public JavaScript files.

### 3. Start both

```bash
npm install
npm run dev              # website: http://localhost:3000

npm run studio:install   # once, and after changes to studio/package-lock.json
npm run studio           # Studio: http://localhost:3333 (second terminal)
```

Log in to the Studio with the account that owns the project.

### 4. Add the first content

Create and **publish** in the Studio:

1. one **Homepage** document (title, subtitle, description)
2. one **Impressum** document
3. some **News Posts** and **Links**

The website works without any content too: texts then come from `messages/*.json`, and empty lists show a placeholder.

## Content types

Defined in `studio/schemaTypes/`, the only place where the schema is maintained.

| Type | Used on | Notes |
|---|---|---|
| `homepage` | `/[locale]` | Create only one |
| `newsPost` | `/[locale]`, `/[locale]/news`, `/[locale]/news/[slug]` | Needs a slug to appear |
| `link` | `/[locale]/info/links` | Sorted by `sortOrder` |
| `impressum` | `/[locale]/impressum` | Create only one |
| `localizedString`, `localizedBlock` | inside the types above | Text fields with `de` and `en` |

Content is written for children (3rd grade and up): simple, fun and encouraging.

### Languages

Every text has a German and an English field; the page language decides which one is shown. In news, German fills in if the English text is missing. Links, homepage and impressum have no such fallback, so fill in both languages there.

### Featured news on the homepage

The homepage shows one article in full, followed by the four most recent other articles. The checkbox **Featured on homepage** in a news post controls the top spot:

- one article ticked: that article is shown
- several ticked: the one with the latest "Published At" date wins
- none ticked: the newest article is shown

Ticked articles have a ⭐ in the Studio list. As with every change, press **Publish**; the website shows it on the next page load.

The news page lists all articles, newest first, six per page (`NEWS_PAGE_SIZE` in `lib/news.ts`).

## Add or change a content type

1. Edit or add a file in `studio/schemaTypes/`; register new types in `studio/schemaTypes/index.ts`.
2. Add or extend the query in `lib/sanity/queries.ts`, including its entry in `SANITY_QUERIES`.
3. Load it in the page with `useAsyncData()` and `sanityFetch({ queryId, params })`.
4. Check with `npm run studio:build` and `npm run build`.

New fields are empty in existing documents until someone edits them, so queries must cope with missing values.

## Website integration

| File | Purpose |
|---|---|
| `lib/sanity/env.ts` | Project ID, dataset and API version from the runtime config |
| `lib/sanity/client.ts` | `sanityFetch()` for pages, `fetchFromSanity()` for the server |
| `lib/sanity/queries.ts` | All GROQ queries, as an allowlist |
| `lib/sanity/image.ts` | Image URLs in the required size |
| `lib/news.ts` | News types, page size, news links and dates |
| `server/api/sanity/query.post.ts` | Endpoint for browser requests |
| `app/components/sanity/PortableTextRenderer.vue` | Renders rich text |

The older names `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` and `NEXT_PUBLIC_SANITY_API_VERSION` also work for the website.

## Production

- **Website:** put the variables into `.env.local` on the server **before** building. They are baked in at build time, so rebuild after changing them. See [DEPLOYMENT.md](DEPLOYMENT.md).
- **Studio:** running it locally is enough, because it writes straight to the Sanity project. To give other editors access without a local setup, host it for free at `<name>.sanity.studio`:

  ```bash
  cd studio
  npx sanity@latest deploy
  ```

  Schema changes then need another deploy to reach the hosted Studio. Invite editors at [sanity.io/manage](https://www.sanity.io/manage).

The website deployment does not install or build the Studio.

## Troubleshooting

| Problem | Solution |
|---|---|
| `SANITY_STUDIO_PROJECT_ID is missing` | Create `studio/.env.local` (step 2) and restart the Studio |
| Website shows placeholders only | Check the project ID in the root `.env.local`, restart `npm run dev` or rebuild |
| Studio has content, website does not | Publish the documents; check that the dataset is public and the same in both files |
| A news post does not appear | It needs a slug and must be published |
| Studio reports a CORS error | Only `localhost:3333` is allowed by default. For other addresses, run in `studio/`: `npx sanity cors add <address> --credentials` |
| A new field is missing in the Studio | Restart `npm run studio`; deploy again if the Studio is hosted |

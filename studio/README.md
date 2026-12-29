# Sanity Studio

The editing interface for the content of [Ollis Astro Club](https://www.ollis-astro-club.com). It has its own dependencies and is independent of the Nuxt app in the repository root.

From the repository root:

```bash
cp studio/.env.example studio/.env.local   # then enter your Sanity project ID
npm run studio:install
npm run studio                             # http://localhost:3333
```

- `schemaTypes/` – content types, the only source of truth for the schema
- `env.ts` – reads the project ID and dataset from `.env.local`
- `sanity.config.ts`, `sanity.cli.ts` – Studio and CLI configuration

Full guide, including how to create a Sanity project: [AI_DOCS/SANITY.md](../AI_DOCS/SANITY.md).

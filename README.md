# Engineering portfolio

**To change what the site says or shows, see [content/README.md](content/README.md).**

## Put it online

Use one of these. Both rebuild automatically when you commit to the `main` branch.

### GitHub Pages

1. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Actions → Publish to GitHub Pages → Run workflow** (only needed the first time).
3. Your address appears on the Settings → Pages screen.

On a free GitHub account the repository must be public.

Own domain: enter it under **Settings → Pages → Custom domain**, follow GitHub's DNS instructions, then run the workflow once more.

### Vercel

1. In Vercel choose **Add New → Project** and import this repository.
2. Press **Deploy**. The settings are already in `vercel.json`.
3. Own domain: add it under the project's **Settings → Domains**.

## For developers

```sh
bun install
bun run dev           # local preview
bun run build:static  # plain files in dist/client
bun run test
```

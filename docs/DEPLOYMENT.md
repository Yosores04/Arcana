# Publishing ARCANA

ARCANA ships as a static site. Card readings and journal entries run in the visitor’s browser. The deployment needs no server, database, API keys, or secrets.

## Release checks

Use Node.js 22 LTS. From a clean checkout, run `npm ci`, `npm audit`, `npm run lint`, `npm test`, `npm run art:validate`, and `npm run build`. The build includes TypeScript checking and generates the service worker. Preview the resulting `dist/` locally with `npm run preview`. Test that build with `ARCANA_URL=http://127.0.0.1:4173/`, `ARCANA_OFFLINE=1`, and `npm run test:browser`. Set the two environment variables in your shell before running the browser suite. Local preview applies the project’s headers and missing-page response so the production checks can run before hosting is connected.

The **Verify ARCANA** GitHub Actions workflow runs these checks on pull requests and pushes to `develop` and `main`. Its repository access is read-only.

## Preview changes before release

Use `develop` for ongoing changes. Push changes there and check **Verify ARCANA** in GitHub Actions. Cloudflare Pages serves the latest successful build at the [development preview](https://develop.arcana-8a9.pages.dev/). Journals on the preview belong to that address and browser.

When the checks pass and the preview is ready, open a pull request from `develop` into `main`. Merging triggers the production build for `arcana.yosores.tech`. [Cloudflare Pages branch previews](https://developers.cloudflare.com/pages/configuration/preview-deployments/#preview-aliases)

## Cloudflare Pages

| Setting | Value |
| --- | --- |
| Repository | `Yosores04/Arcana` |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Custom domain | `arcana.yosores.tech` |

Test the Pages URL first. Add `arcana.yosores.tech` in the Pages project’s Custom domains settings. If DNS stays with the registrar, create only the `arcana` CNAME using the target shown by Pages. The portfolio domain’s records can be configured independently when it is ready. [Cloudflare custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)

Pages reads `dist/_headers` and `dist/404.html`. On another host, configure the equivalent headers and have it serve `404.html` with status `404` for missing paths. App links such as `/#/deck/18-the-moon` use a URL fragment. The browser handles those routes, so an unknown fragment gets the ARCANA error screen after an HTTP `200` for the shell. [Cloudflare headers](https://developers.cloudflare.com/pages/configuration/headers/), [Cloudflare serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)

## Verify the live deployment

1. Check that the custom domain serves a valid certificate and redirects HTTP to HTTPS.
2. Check that `/missing/page` returns HTTP `404` with the ARCANA recovery page. Open `/#/deck/18-the-moon` to verify card deep links.
3. In the browser’s Network panel, check the home response for `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy`, and `Referrer-Policy`. Check `sw.js` for `Cache-Control: no-cache`.
4. Run a reading from shuffle through reveal on the custom domain. Save and reload a journal entry, export it, and verify that the installed app opens offline. Journal storage is specific to each browser and origin. Entries made on a local preview or the Pages URL stay there, and JSON export is available for backup.

## Protect access and recover a release

Use two-factor authentication on GitHub, Cloudflare, and the registrar. Grant the hosting integration access to the ARCANA repository and restrict production deployment privileges to maintainers. In GitHub, enable Dependabot alerts and require the `verify` job on `main` if branch protection is available. Pages deployments follow the configured production branch, so changes pushed there can go live once hosting is connected.

Traffic filtering and availability are handled at the hosting layer. Verify the protection available for the custom hostname in Cloudflare. A proxied hostname uses the zone’s security settings as well as Pages-managed settings. [Cloudflare Pages and custom-domain security settings](https://developers.cloudflare.com/pages/configuration/debugging-pages/#differences-between-pagesdev-and-custom-domains)

Keep a known-good release in Git. If a deployment breaks, roll back to a previous production deployment in the Pages dashboard. Fix the branch before the next production build so it contains the recovered behavior. [Cloudflare Pages rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)

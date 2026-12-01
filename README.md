# Oratorio de la Virgen de Fátima

A responsive Spanish and English rosary built with plain JavaScript and Bootstrap 5.3.8. No build step or backend is required.

Open `index.html` in a browser, or serve this folder:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000. The complete folder can be deployed to any static website host.

## Prayer flow

Oraciones iniciales → five mysteries → Oraciones finales → Letanías de la Santísima Virgen → Cierre → Consagración.

The mysteries use the visitor's local date: Gozosos on Monday/Saturday, Dolorosos on Tuesday/Friday, Gloriosos on Wednesday/Sunday, and Luminosos on Thursday. A prayer session keeps its selected group until INICIO starts it again. SIGUE appears after the prayer text. INICIO is always visible. Browser Back/Forward and page links work through URL hashes.

## Add mystery descriptions

Edit `js/content.js`. Each mystery has a `title` and an empty `description`:

```js
{
  "title": "La Encarnación del Hijo de Dios (Lucas 1, 37).",
  "description": "Add the Spanish meditation here."
}
```

Descriptions appear automatically below the mystery title when present. Use `\n` for paragraph breaks. Prayer content is rendered as text, so no HTML markup is needed. Spanish content lives in `js/content.js`; English content lives in `js/content-en.js`. Add each meditation separately in both languages.

## Colors

Header title: `#0c2340`; reading text: `#444`; buttons: `#226bc9` with `#fff` text. The warm background and green progress marker match the Flutter version. Adjust colors in `css/styles.css`.

## Checks

```sh
node --test tests/*.test.cjs
```

Bootstrap CSS is bundled in `vendor/bootstrap.min.css` so the page does not need a CDN at runtime. Bootstrap is MIT licensed; its license is included in `vendor/LICENSE.bootstrap`.

## Language settings

The URL determines the language: Spanish is the default, and an `/en/` path segment selects English. The menu includes an English / Español link immediately before About / Acerca de. This link navigates to the corresponding language URL, preserving the current page hash and query string. No account or backend is needed.

- `js/locales.js`: interface strings, page labels, prayer headings, accessibility labels, and formatting templates.
- `js/content.js`: Spanish prayers and mysteries.
- `js/content-en.js`: English prayers and mysteries.

Language names are shown in their own languages (Español / English). The page's HTML language and tab title follow the selection. URL hashes stay stable across languages so browser navigation continues to work. English content uses familiar English prayer wording where applicable and translations of the supplied Spanish texts elsewhere; the source abbreviations in the closing prayers are retained.

To add another language, supply a matching content file and UI dictionary in `locales.js`, update the language menu link in `app.js`, and extend the language path helpers in `navigation.js`.

## Deployment

`npm run build` increments the patch number in `package.json` (starting at `1.1.0`, the next build is `1.1.1`) and adds `<meta name="app-version" content="…">` to both language pages. Successful builds save the new version in `package.json` and `package-lock.json`. Edit the major and minor numbers in `package.json` manually when needed.

To prepare the site for hosting, use the deployment script. This creates a  folder containing only the production files (excluding tests, documentation, and Git history), which should then be uploaded to your web host.



 Navigation and supplementary pages

The top-left menu opens Presentación, Recomendaciones Previas, Rosario, Consagración, Despedida, Cancionero, and Hacer y No Hacer. The latter page is titled Recibir el Apostolado. Every supplementary page includes a Rosario button at the bottom. Rosario remains the default landing page.

Edit Spanish and English supplementary content in `js/pages.js`. Menu labels live in `js/locales.js`; URL routing is defined in `js/navigation.js`. Links use hashes, so no server rewrite configuration is required. Direct links, refresh, and browser Back/Forward work on all pages. The farewell song has a direct link at `#cancionero/adios-reina-del-cielo`.

The songbook uses two columns on wider screens. Recibir el Apostolado has separate Sí/No columns with checkmark/cross bullets. Both layouts stack on narrow screens. The English songbook is intentionally empty until suitable English songs are selected. Spanish songs remain available.

## Rosary navigation

The rosary has ten pages. After Cierre, SIGUE opens Consagración, using the same content as the standalone menu page. The rosary route is `#rosario-consagracion`; the menu route remains `#consagracion`.

Each numbered progress circle is a keyboard-accessible button that jumps to that rosary page. Switching languages or using Back/Forward preserves the selected page.

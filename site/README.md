# LayerForge Parts Static Storefront

This folder contains a small static storefront for 3D printed parts. It includes product browsing, cart behavior, register/login flows, checkout gating, and a custom quote form.

The account system uses Supabase when `config.js` contains a project URL and public anon key. If Supabase is not configured, the site falls back to browser-local storage for authorized testing. Do not use the fallback mode as production authentication or collect real customer data with it.

## Run Locally

```powershell
npx --yes http-server@latest site -p 4173 -a 127.0.0.1 -c-1
```

Then open `http://localhost:4173`.

## Supabase Setup

1. Create a Supabase project.
2. Open the SQL editor and run `site/supabase/schema.sql`.
3. In **Authentication -> URL Configuration**, add the local URL and deployed Pages URL as allowed redirect URLs.
4. Copy `site/config.example.js` to `site/config.js`, then set:

```js
window.LAYERFORGE_SUPABASE = {
  url: "https://YOUR-PROJECT.supabase.co",
  anonKey: "YOUR-PUBLIC-ANON-OR-PUBLISHABLE-KEY",
};
```

The anon key is designed to be public in browser apps. Keep row level security enabled and do not put service-role keys in this site.

## Publish Online

The included GitHub Actions workflow uploads this `site` directory to GitHub Pages.

1. Push this repository to GitHub.
2. In the GitHub repository, open **Settings -> Pages**.
3. Set the Pages source to **GitHub Actions**.
4. Run the **Deploy static storefront to Pages** workflow or push to `main`.

The deployed URL will appear in the workflow summary.

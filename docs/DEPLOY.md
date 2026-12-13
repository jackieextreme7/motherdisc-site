# Getting the website online (free) : exact steps

Cost: $0. The site is static, so Cloudflare Pages hosts it for free on a `*.pages.dev` address. Only you can do steps 1 to 3 (they need your accounts). Nothing here buys a domain or a plan.

## 1. Put the code on GitHub (private)
1. Sign in at github.com. Click **New repository**. Name it `motherdisc-site`. Choose **Private**. Do not add a README. Click **Create repository**.
2. In a terminal in `C:\Users\Aarons\Documents\SmootisonGames-site`, run these two lines (replace `YOUR-NAME`):
```powershell
git remote add origin https://github.com/YOUR-NAME/motherdisc-site.git
git push -u origin master
```
GitHub will ask you to sign in the first time. The push uploads the code only; `data/`, `node_modules/` and `.env` are excluded.

## 2. Connect Cloudflare Pages
1. Sign in (or sign up, free plan) at dash.cloudflare.com. Go to **Workers & Pages**, then **Create**, then the **Pages** tab, then **Connect to Git**.
2. Authorise Cloudflare to read the `motherdisc-site` repository only.
3. Settings: **Production branch** `master`. **Framework preset** None. **Build command** leave empty. **Build output directory** `public`. Click **Save and Deploy**.
4. In about a minute you get an address like `https://motherdisc-site.pages.dev`. That is the link to send to people. Every later `git push` to `master` redeploys automatically.

## 3. What will and will not work at that address
Works: homepage, three game pages, parent guide, teacher information, startup ident, 404 page, HTTPS.
Clearly labelled "coming soon": teacher sign-in and class codes (`/teachers/`, `/join`). No form on the live site collects anything.

## Check it (from a phone on mobile data)
Open the address, then `/parents/`, `/city93/`, `/brand/ident/`. Turn your computer off and reload: it must still load.

## Later (not needed for the first launch)
- Custom domain: buy only after the name clearance in `docs/PLAN_AND_STATUS.md` is done; Cloudflare Pages then adds it under Custom domains.
- Teacher portal and class codes: see `docs/PRODUCTION_ARCHITECTURE.md` for the Supabase and Cloudflare Workers plan and what has to be proven in Roblox first.

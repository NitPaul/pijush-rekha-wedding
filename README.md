# পিযুষ ও রেখা: wedding reception invitation

Animated invitation website for the wedding (রবিবার, ১৩ ডিসেম্বর ২০২৬) and reception (বুধবার, ১৬ ডিসেম্বর ২০২৬, স্মৃতি কমিউনিটি সেন্টার, ফেনী) of পিযুষ কান্তি বনিক and রেখা বিশ্বাস.

Static site: HTML, CSS and vanilla JS, with GSAP vendored in `public/js/vendor/`. No build step. The site is the `public/` folder.

## Deploy on Vercel
1. Go to <https://vercel.com/new> and import this GitHub repository.
2. Leave every setting as it is (Framework preset: Other, no build command). `vercel.json` already serves `public/`.
3. Click **Deploy**.
4. If the address Vercel gives you is not `https://pijush-rekha-reception.vercel.app`, put the real address in the `og:url`, `og:image` and `twitter:image` tags near the top of `public/index.html` and push. Otherwise WhatsApp and Facebook link previews will have no picture.

Every push to `main` redeploys automatically.

## Run locally
`npx serve public` (or any static server pointed at `public/`).

## Where to change things
| Change | Where |
|---|---|
| Names, dates, venue, invitation text | `public/index.html` |
| Countdown, RSVP endpoints, calendar events, assistant answers | `public/js/main.js` |
| Colours, type, layout | `public/css/styles.css` |
| Fonts | `node tools/fetch-fonts.mjs` |

## Blessings form
The form uses the same Web3Forms key and Google Sheet as the earlier Aparajita & Apurba site.
Messages from this site start with `[পিযুষ–রেখা]`. The Sheet's notification email subject still names the earlier couple.

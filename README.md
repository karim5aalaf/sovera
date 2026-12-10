# Sovéra: online store for a women's fashion brand

A complete, bilingual (English / Arabic) online store with its own admin panel, built for an Egyptian womenswear brand. No Shopify and no monthly fee: it runs on Cloudflare's free plan, with the shop, the server and the database in one small project.

**▶ Live store: [sovera-42i.pages.dev](https://sovera-42i.pages.dev)** (the admin panel is password-protected; see the screenshots below)

![Sovéra home page](docs/screenshots/home.png)

## What it does

**For shoppers**
- Browse the collection by category, sort, and open a product page with a photo gallery, colours, sizes and a size guide
- Full **Arabic** version with right-to-left layout and Arabic typography, switchable in one tap and remembered
- Bag, wishlist, gift wrapping with a personal message, and **"Complete the look"**: add a styled outfit in one click
- **Cash on delivery** anywhere in Egypt, with delivery fees by governorate and free delivery over a set amount
- **"Notify me"** when a sold-out size comes back, and a newsletter sign-up
- Works on phones, tablets and desktops

**For the store owner** (`/admin`, password protected)
- Orders with statuses (new, confirmed, shipped, delivered, cancelled), one-click copy of the phone number and a WhatsApp link to the customer
- Add and edit products, upload photos, mark items as new or limited, set sold-out sizes
- See who asked to be notified, and the email list
- **New-order alerts on Telegram**, plus a chime and a counter in the browser tab while the admin is open

## Screenshots

| Product page | Shop |
|---|---|
| ![Product page](docs/screenshots/product.png) | ![Shop](docs/screenshots/shop.png) |

| Arabic | Bag |
|---|---|
| ![Arabic home page](docs/screenshots/home-ar.png) | ![Shopping bag](docs/screenshots/bag.png) |

| Checkout | Admin: orders |
|---|---|
| ![Checkout](docs/screenshots/checkout.png) | ![Admin orders](docs/screenshots/admin-orders.png) |

<p>
  <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="260">
  <img src="docs/screenshots/mobile-product-ar.png" alt="Arabic product page on a phone" width="260">
</p>

## How it is built

| Part | Technology |
|---|---|
| Shop and admin | Plain HTML, CSS and JavaScript: no framework and no build step, so pages load fast |
| Server | Cloudflare Pages Functions (`functions/api`) |
| Database | Cloudflare D1 (SQLite): products, photos, orders, wishlists, sign-ups |
| Alerts | Telegram Bot API |

**Safety built in**
- Prices, stock and delivery fees are always recalculated on the server: a shopper can't change a price in the browser.
- Every order field is checked (Egyptian mobile format, governorate, address) and cleaned before it is saved.
- The admin password is kept as a Cloudflare secret, never in the code, and compared in a way that doesn't leak timing.

## Run it yourself

- **Shop:** `/`, in English and Arabic, with cash on delivery anywhere in Egypt
- **Admin:** `/admin`, where you see orders, change their status, add or edit products, upload photos and see your email list

### What's in this folder

| Folder / file | What it is |
|---|---|
| `public/index.html` | The shop customers see |
| `public/admin/index.html` | Your admin page |
| `functions/api/…` | The server: saves orders, checks prices, serves photos |
| `functions/_lib/shop.js` | Store rules: delivery fees (EGP 80 Cairo/Giza, 120 elsewhere), free delivery from EGP 3,000 |
| `db/schema.sql` | The database tables |
| `db/seed.sql` | The 8 sample products |
| `design/prototype.html` | The original design prototype |
| `.dev.vars` | The admin password for testing on this computer only. Never share it. |

### Run it on this computer

Open PowerShell in this folder and run:

```
npm run dev
```

Then open http://127.0.0.1:8788 for the shop and http://127.0.0.1:8788/admin for the admin page.
The admin password for local testing is in the `.dev.vars` file.

### Put it online (one time, about 15 minutes)

1. Create a free account at https://dash.cloudflare.com/sign-up.
2. In this folder, sign in: `npx wrangler login` (a browser window opens; click Allow).
3. Create the online database: `npx wrangler d1 create sovera-db`.
   Copy the `database_id` it prints into `wrangler.toml`, replacing the zeros.
4. Create the tables and sample products: `npm run db:remote`
5. Create the site: `npx wrangler pages project create sovera --production-branch main`
6. Choose a **strong** admin password (at least 12 characters) and save it:
   `npx wrangler pages secret put ADMIN_PASSWORD --project-name sovera`
7. Publish: `npm run deploy`

Your shop is now live at **https://sovera.pages.dev** (or a similar name Cloudflare shows you).

### Connect your domain (after you buy it)

Cloudflare dashboard → Workers & Pages → `sovera` → Custom domains → Set up a domain → type `sovera.com` and follow the steps.
Buying the domain from Cloudflare Registrar is the simplest option, because it connects automatically.

### Every time you change the code

Run `npm run deploy`. Products, photos and orders live in the database, so changing them from `/admin` needs no deploy.

### Free plan limits (plenty for a new brand)

- 100,000 page and API requests per day
- 5 GB database, with product photos stored inside it (about 200–400 KB each)
- Unlimited visitors to the static pages

### New-order alerts on your phone (Telegram, free)

Go to `/admin` → **Alerts** and follow the 3 steps on the page:
1. In Telegram, message **@BotFather**, send `/newbot`, and paste the token it gives you.
2. Open your new bot, press **Start**, then click **Link my Telegram**. You can repeat this for other phones.
3. Click **Send test alert**.

Every new order then arrives as a Telegram message with the order number, the total to collect, the items, and the customer's name, phone and address.
While `/admin` is open, it also checks every 30 seconds, plays a chime and shows the number of new orders in the browser tab.

### Not built yet

- Card and wallet payments (Paymob): the checkout shows them as "coming soon"
- Email alerts: possible after the domain is connected
- Automatic courier booking (Bosta): for now, book deliveries yourself

## Credits

Sample product photos are from [Unsplash](https://unsplash.com/license) (free to use under the Unsplash License). Fonts from Google Fonts. The order-celebration sound is "Birthday crowd party cheer" from [Mixkit](https://mixkit.co/license/#sfxFree) (Mixkit Sound Effects Free License).

## License

**All rights reserved.** This code is published so you can see how I work. You may view it and run it locally to evaluate it, but not copy, reuse, resell or host it without my written permission. See [LICENSE](LICENSE).

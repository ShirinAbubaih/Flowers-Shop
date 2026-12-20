# 🌸 Shirin & Anoud Flowers Shop

A multi-page flower shop website built with plain **HTML, CSS and JavaScript** — no frameworks, no build step, no server required. Browse flowers, seeds and fertilizer, add items to a cart, create an account, and watch DIY flower tutorials.

## Features

- **Shop** – three catalog pages: Flowers, Plants & Seeds (flip cards), and Fertilizer
- **Bouquets** – ready-made bouquets with a star rating on each card
- **Shopping cart** – add from any page, change quantities, remove items, see a live item count in the navigation bar; the cart is remembered between pages and visits
- **Sign up / Log in** – create an account, log in and out, and edit your profile (name, email, job, password)
- **Checkout** – requires being logged in, then sends you back to your cart
- **DIY tutorials** – embedded YouTube videos, and visitors can add their own by pasting a YouTube link
- **About Us** page with a "Read more" toggle
- Responsive layout that works on desktop and mobile

## Pages

| Page | File |
| --- | --- |
| Home | `Home.html` |
| Flowers | `Shop.html` |
| Plants & Seeds | `Shop2.html` |
| Fertilizer | `Shop3.html` |
| Bouquets | `Bouquet.html` |
| DIY Tutorials | `DIY.html` |
| Cart | `Cart.html` |
| About Us | `About_us.html` |
| Profile | `Profile_Page.html` |
| Login / Sign up | `Login.html` |

## Getting started

No installation is needed.

1. Download or clone the repository.
2. Open `Home.html` in any modern browser (Chrome, Edge, Firefox, Safari).

Keep all files in the same folder so that the scripts and images load correctly. An internet connection is needed for the Google Font and the YouTube videos.

## Project structure

```
├── Home.html, Shop.html, Shop2.html, Shop3.html, Bouquet.html,
│   DIY.html, Cart.html, About_us.html, Profile_Page.html, Login.html
├── auth.js          # sign up, log in, log out, profile updates
├── cart.js          # shared shopping cart (used by every page)
├── FlowersShop.txt  # planned database schema (SQL)
└── *.png, *.jpg, *.svg   # logos, photos and product images
```

## How it works

- **Cart** – `cart.js` stores the cart in the browser's `localStorage`. Any "Add to Cart" button inside a product card is picked up automatically.
- **Accounts** – `auth.js` stores accounts in `localStorage` as well. Passwords are saved as salted SHA-256 hashes, never as plain text.
- **Product images** – each product first tries to load its photo (for example `flower1.png`, `Sunflower.png`, `Red_flower.png`) and falls back to the bundled `.svg` illustration if the photo is missing. To use your own pictures, drop files with those names into the project folder.

## Limitations

This is a front-end project, so:

- Accounts and carts live **only in the visitor's own browser**. They are not shared between devices and are lost if the browser data is cleared.
- Checkout clears the cart and shows a thank-you message; there is **no real payment or order processing**.
- Because there is no server, the login is suitable for learning and demos, not for a production shop.

`FlowersShop.txt` contains a planned MySQL schema (users, products, bouquets, cart, DIY tutorials) for a future back-end version. The website does not connect to it yet.

## Possible next steps

- Add a back-end (for example PHP + MySQL) using the included schema
- Real payment and order history
- Product search and filters
- Connect the "Add your tutorial" feature to a database so tutorials are saved for everyone

## Publishing on GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Branch**, choose `main` and `/ (root)`, then save.
3. Your site will be available at `https://<your-username>.github.io/<repository-name>/Home.html`.

GitHub Pages is case-sensitive, so file names in the code must match the files exactly (for example `Red_flower.png`, not `red_flower.png`).

## Authors

Made by **Shirin AbuBaih** and **Anoud Abdusalam**.

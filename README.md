# JOVELYN starter website

This is the first front-end prototype for the JOVELYN homemade bakery website.

## Files
- `index.html` — page structure and content
- `css/style.css` — visual design and responsive layout
- `assets/music.mp3` — background music (replace with your own file, same name)
- `js/data.js` — products, prices and business details
- `js/fx.js` — news strip, animations and the cherry hunt
- `js/main.js` — screen navigation, cake builder, story book, catalogue, cart, checkout, forms and music

## Run locally
1. Extract this folder.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.

## Before publishing
- Edit `js/data.js`: real products, prices, photos, delivery charge, lead time, time slots and contact details. All current values are samples.
- Set `whatsappNumber` to receive order requests on WhatsApp. While it is empty, forms only show a preview.
- Not built yet (needs a backend): stored orders, online payment, admin dashboard, order tracking, image upload.

## Important hosting note
Use GitHub to store/version the source code. For the live commercial store, deploy to a hosting service suitable for e-commerce rather than GitHub Pages.

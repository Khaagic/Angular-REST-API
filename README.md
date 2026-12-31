# Mini Shop: Angular frontend

The shop and the admin pages. The backend is the Spring Boot project `ecommerce`.

## Start

1. Start the backend first. It must answer on http://localhost:8080.
2. In this folder, run:

```bash
npm install
npm start
```

3. Open http://localhost:4200

Admin login for your own computer: `admin@minishop.test` / `admin12345`

## Commands

| Command         | What it does                                      |
| --------------- | ------------------------------------------------- |
| `npm start`     | Runs the shop and reloads it when you save a file |
| `npm test`      | Runs the tests                                    |
| `npm run build` | Makes the files for a real server in `dist/`      |

## Folders

```text
src/app/
├── core/        used once for the whole app: API address, login, header, movement
├── shared/      small parts that many pages use: form field, page numbers, dialog
└── features/    one folder for each part of the shop
    ├── home/  products/  cart/  checkout/  orders/  account/
    └── admin/   the browser downloads it only when an admin opens it
src/styles/      colors (tokens.css), shared classes and movement
public/images/   products/ and home/ (the photo and the video at the top)
```

## Good to know

- `proxy.conf.json` sends `/api` to `localhost:8080`, so the login cookie works while you develop.
- The login is in a cookie that JavaScript can't read. `core/auth/auth-store.ts` only knows who is logged in.
- The cart is in the browser (`localStorage`). It holds only product ids, numbers and what is selected for checkout. The price always comes from the API.
- The pictures are 3D samples, not real photos. Before you sell for real, use photos of your own products.
- To add a product picture, put the file in `public/images/products/` and write `/images/products/name.jpg` in the admin form. A `https://` link works too. A square photo with a plain light background looks best.
- The 8 sample pictures end with `.svg`, because the sample products in the backend use these names. Each file has a normal photo inside.
- Movement uses only `transform` and `opacity`. Please keep this rule, because it keeps the shop smooth.
- On a real server, send `/api` to the backend on the same address, and send all other unknown URLs to `index.html`.
# Angular-REST-API

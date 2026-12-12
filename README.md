# Herbal Product App Backend

Express API using MongoDB/Mongoose. Requires Node.js 24 or later.

## Run locally

Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/herbal-products
AUTH_SECRET=replace-with-a-long-random-secret
SECRET_KEY=replace-with-a-different-random-secret
STRIPE_SECRET_KEY=sk_test_replace-this
FRONTEND_URL=http://localhost:5173
PORT=3000
```

`MONGODB_URI`, `AUTH_SECRET`, and `SECRET_KEY` are required for normal application use. Stripe checkout also requires `STRIPE_SECRET_KEY`; `FRONTEND_URL` and `PORT` are optional. Keep `.env` private and do not commit real secrets.

The local server starts listening only after MongoDB connects. Database-backed API routes also await a shared cached connection, including when served through Vercel. If the connection fails, those routes return `503` instead of running queries against a disconnected database. The basic health endpoint remains available independently.

```powershell
npm install
npm start
```

Run the local API, security, and response-time smoke tests with:

```powershell
npm test
```

Tests stub database model calls and do not require MongoDB or Stripe credentials. The response-time test is a small local smoke check, not a production benchmark.

## Authentication and permissions

Send authenticated requests with:

```http
Authorization: Bearer <token>
```

Tokens are issued by login and expire after one hour. Public signup creates a regular user; account updates cannot change roles. Users can read, update, and delete their own account and view their own orders. Admins can manage accounts, view all orders, update order status, and manage product stock.

## API endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Basic health check |
| `GET` | `/api/health/auth` | Authenticated | Authenticated health check |
| `GET` | `/api/products/` | Public | List products |
| `GET` | `/api/products/types` | Public | List product types |
| `GET` | `/api/products/builder-steps` | Public | Get product-builder configuration |
| `GET` | `/api/products/admin/stock` | Admin | List product stock |
| `PUT` | `/api/products/admin/:productId/stock` | Admin | Set product stock; body: `{"stock": 10}` |
| `GET` | `/api/ingredients/fetch/:type/:role` | Public | Filter ingredients by suitability and role |
| `GET` | `/api/ingredients/info/:id` | Public | Get an ingredient by MongoDB ID; unknown or malformed IDs return `404` |
| `POST` | `/api/auth/signup` | Public | Create a regular account; body includes `name`, `email`, `password`, and `phone` |
| `POST` | `/api/auth/login` | Public | Log in with `email` and `password`; returns a bearer token |
| `GET` | `/api/auth/me` | Authenticated | Get the current account |
| `GET` | `/api/auth/getuser?id=:id` or `/api/auth/getuser?email=:email` | Owner or admin | Get an account |
| `PUT` | `/api/auth/update/:id` | Owner or admin | Update `name`, `email`, `phone`, or `delivery_address` |
| `DELETE` | `/api/auth/:id` | Owner or admin | Delete an account |
| `POST` | `/api/custom/calculate-price` | Public | Calculate a custom product price |
| `POST` | `/api/custom/create` | Authenticated | Save a custom product for the current user |
| `GET` | `/api/cart/getusercart` | Authenticated | Get the current user's cart |
| `POST` | `/api/cart/add` | Authenticated | Add an item; body: `itemType`, `itemId`, optional `quantity` |
| `POST` | `/api/cart/removefromcart` | Authenticated | Remove a cart line using `cartItemId` |
| `PUT` | `/api/cart/updatecartitem` | Authenticated | Set a cart line's `quantity` using `cartItemId` |
| `DELETE` | `/api/cart/clearcart` | Authenticated | Empty the current user's cart |
| `POST` | `/api/checkout/create-session` | Authenticated | Create a Stripe checkout session |
| `GET` | `/api/checkout/session-status?session_id=:id` | Authenticated | Get checkout status for the current user |
| `GET` | `/api/orders/:userId` | Owner or admin | Get the user's orders; admins receive all orders |
| `PUT` | `/api/orders/:userId/:orderId` | Admin | Update order status to `processing`, `shipped`, `delivered`, or `cancelled`; `userId` must match the admin token |


`load_datasets.js` deletes and recreates the ingredient and product sample data. This generates new MongoDB IDs, so previously saved ingredient IDs may no longer resolve.

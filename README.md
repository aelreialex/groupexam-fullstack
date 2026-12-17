# Nisses Korvmoj

A fullstack take-away web application built with TypeScript for **Nisses Korvmoj**, a classic Swedish hot dog stand. Developed as a group examination project covering design, agile planning, fullstack implementation, and cloud deployment.

## Project Links

| Resource                      | Link                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| Live Frontend (Vercel)        | `https://nisses-korvmoj.vercel.app/`                                                    |
| Deployed Backend API (Render) | `https://groupexam-fullstack.onrender.com`                                              |
| Sprint Documentation          | [sprintDocs.md](./sprintDocs.md)                                                        |
| Figma Design                  | `https://www.figma.com/design/ClJJ7UJfh6aZhiZqi3hah6/Nisses-Korvmoj?node-id=0-1&m=draw` |

---

## 1. Project Description

### Overview

Nisses Korvmoj is a take-away ordering and restaurant management platform tailored for hot dog enthusiasts. The concept combines a warm, rustic visual identity inspired by a traditional street kiosk with a modern ordering flow. Customers can browse the menu and daily lunch specials, customize meals with toppings and sauces, generate personalized hot dog combinations with an integrated AI assistant, pay online via Stripe, and follow their order status in real time.

On the operations side, authenticated staff members manage incoming paid orders through a live kitchen board, while administrators oversee daily sales statistics, ingredient stock levels, menu and lunch visibility, and staff accounts.

### Key Features

- **Customer Storefront:** Responsive menu featuring meals, daily lunch highlights ("Dagens lunch"), drinks, dynamic allergen calculation per customization, and a persistent shopping cart.
- **Nisses Korvlabb (AI Dish Generator):** Integrated generative AI feature powered by Groq (`openai/gpt-oss-20b`) rather than a generic chatbot. Customers describe what they are craving, and the system constructs a custom dish exclusively from in-stock, customizable ingredients, validated server-side for ingredient rules and pricing.
- **Online Checkout and Order Tracking:** Server-side cart validation and price snapshots, Stripe Checkout integration (with redirect confirmation and webhook support), optional Brevo email receipts, and real-time order status updates over Socket.IO.
- **Staff Kitchen Dashboard:** Role-protected order board displaying paid orders across `pending`, `preparing`, and `ready` stages with instant Socket.IO synchronization across connected staff clients.
- **Admin Dashboard:** Overview of daily revenue, paid order counts, and out-of-stock ingredients; staff account creation, role management, and activation controls (protected by MongoDB transactions so the last active admin cannot be locked out); and menu/lunch management.
- **Security and Accessibility:** `httpOnly` JWT cookie authentication, bcrypt password hashing, shared Zod schema validation, Content Security Policy (CSP) headers in `vercel.json`, IP-based rate limiting on the AI endpoint, and keyboard-accessible semantic UI components.

### Architecture and Tech Stack

This repository is an npm workspaces monorepo organized into three parts:

- **`apps/backend`:** REST API and Socket.IO server built with Express 5, TypeScript, Mongoose (MongoDB), Stripe, Groq SDK, and Brevo. Deployed on Render.
- **`apps/frontend`:** Single-page application built with React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Motion, TanStack Query, Zustand, and React Router. Structured with internal frontend workspace packages (`@app/*` under `src/base`, `src/pages`, and `src/core/auth`). Deployed on Vercel.
- **`packages/shared`:** Shared TypeScript types, Zod validation schemas, Socket.IO event contracts, and utility helpers (`@app/shared`) consumed by both frontend and backend.

### Team and Development Process

#### Team

| Member    | Primary Focus |
| --------- | ------------- |
| Jonathan  | Backend       |
| Alexander | Backend       |
| Elias     | Frontend      |
| Sara      | Frontend      |

All team members collaborated on planning, code reviews, and deployment. We switched up the roles for sprint 3 and 4.

#### Workflow

- **Scrum Cadence:** Executed in 1-week sprints with Sprint Planning, Daily Scrum, Sprint Reviews, and Sprint Retrospectives.
- **Design First:** Concept definition and UI designs were created in Figma before implementing visual features.
- **Task Tracking:** Managed via GitHub Projects, breaking user stories down into concrete frontend and backend tasks backed by a shared Definition of Done checklist.
- **Git Strategy:** Structured around `main`, `dev`, and feature branches. All Pull Requests required review and approval from an assigned team member before merging.

---

## 2. Local Installation

### Prerequisites

Ensure the following tools and accounts are available before setting up the project:

- **Node.js** v22 or higher (includes `npm`)
- **MongoDB** (MongoDB Atlas or a local MongoDB instance configured as a replica set; a replica set is required because `PATCH /api/users/:id` uses multi-document transactions)
- **Stripe** account (test API key and optional webhook secret)
- **Groq** API key (required on backend startup for the AI dish generator)
- **Brevo** account (required for sending order confirmation emails)

### Step 1: Clone the Repository and Install Dependencies

```bash
git clone <repository-url>
cd <repository-folder>
npm install
```

Running `npm install` at the repository root installs dependencies for all workspaces (`packages/shared`, `apps/backend`, and `apps/frontend`).

### Step 2: Configure Environment Variables

#### Backend (`apps/backend/.env`)

Create a `.env` file inside `apps/backend/`. Note that `apps/backend/example.env` does not list `BREVO_SENDER_EMAIL` or `STRIPE_WEBHOOK_SECRET`, both of which are used by the backend. Use the complete template below:

```env
# Required for backend startup
CONNECTION_STRING=mongodb+srv://<username>:<password>@<cluster>/<database>
PORT=8080
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_ADDRESS=http://localhost:5173
STRIPE_SECRET_KEY=sk_test_...
GROQ_API_KEY=gsk_...

# Required for Stripe webhooks (optional if confirming payments only via redirect)
STRIPE_WEBHOOK_SECRET=whsec_...

# Required for order confirmation emails via Brevo
BREVO_API_KEY=xkeysib-...
BREVO_SENDER_NAME=Nisses Korvmoj
BREVO_SENDER_EMAIL=noreply@example.com

# Optional: only used by apps/backend/src/scripts/sendTestEmail.ts
BREVO_TEST_EMAIL=test@example.com

# Optional: set to "production" in deployed environments (controls auth cookie flags)
NODE_ENV=development
```

#### Frontend (`apps/frontend/.env`)

Create a `.env` file inside `apps/frontend/`. Several API modules read `import.meta.env.VITE_API_URL` directly without a fallback, so this variable must be defined:

```env
VITE_API_URL=http://localhost:8080
```

Alternatively, set `VITE_API_URL=` (empty string) to route `/api` and `/socket.io` requests through the Vite development proxy configured in `apps/frontend/vite.config.ts`.

### Step 3: Seed the Database

Run the seeding scripts from the repository root in the following order (ingredients must be seeded before products so product references can be resolved):

```bash
npm run seedIngredients
npm run seedProducts
npm run seedUsers
```

If `seedUsers` is not mapped in the root `package.json`, run it directly against the backend workspace:

```bash
npm run seedUsers -w @app/backend
```

This populates:

- 27 ingredients (bases, sausages, condiments, and toppings)
- 16 menu products (10 meals and 6 drinks)
- 1 initial administrator account (`username`: `admin`, `password`: `admin123`)

### Step 4: Run the Application

Start both the backend API and the frontend development server concurrently from the repository root:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API and Socket.IO: `http://localhost:8080`
- Staff login page: `http://localhost:5173/staff`

### Available Commands

| Command                                    | Description                                                     |
| ------------------------------------------ | --------------------------------------------------------------- |
| `npm run dev`                              | Starts backend (`tsx watch`) and frontend (`vite`) concurrently |
| `npm run typecheck`                        | Runs TypeScript type checking across all workspaces             |
| `npm run seedIngredients`                  | Seeds the `ingredients` collection                              |
| `npm run seedProducts`                     | Seeds the `products` collection using existing ingredient IDs   |
| `npm run seedUsers -w @app/backend`        | Seeds the initial `admin` user                                  |
| `npm run build -w @app/backend`            | Bundles the backend into `apps/backend/dist` with `tsup`        |
| `npm run start -w @app/backend`            | Runs the compiled backend (`node dist/index.js`)                |
| `npm run build -w @app/frontend`           | Type-checks and builds the frontend into `apps/frontend/dist`   |
| `npm run lint -w @app/frontend`            | Runs `oxlint` on the frontend codebase                          |
| `npm run fetchIngredients -w @app/backend` | Exports all ingredients to `apps/backend/ingredients.json`      |
| `npm run fetchProducts -w @app/backend`    | Logs all populated products to the console                      |

### Optional: Local Stripe Webhook Forwarding

To test `POST /api/stripe/webhook` locally, forward Stripe events using the Stripe CLI:

```bash
stripe listen --forward-to http://localhost:8080/api/stripe/webhook
```

Copy the signing secret printed by the CLI into `STRIPE_WEBHOOK_SECRET` in `apps/backend/.env`.

---

## 3. Image Hosting and Optimization (Cloudinary)

Product images are hosted on Cloudinary and stored as full HTTPS URLs in MongoDB. No Cloudinary API key or SDK is required for local development or deployment.

### URL-Based Optimization

The shared utility `optimizeImage(url, width)` in `packages/shared/src/utility.ts` rewrites Cloudinary delivery URLs on the client by injecting transformation parameters directly after `/upload/`:

```text
Input:  https://res.cloudinary.com/<cloud>/image/upload/v1795004838/kokt_med_brod.jpg
Output: https://res.cloudinary.com/<cloud>/image/upload/f_auto,q_auto,w_800/v1795004838/kokt_med_brod.jpg
```

Transformation parameters applied:

- `f_auto` - Automatically serves the most efficient image format supported by the browser (such as WebP or AVIF).
- `q_auto` - Applies automatic visual quality compression.
- `w_<width>` - Resizes the image to the requested pixel width (defaults to `800`).

### Usage Notes

- **Fallback behavior:** If a URL does not contain `/upload/` (for example, a non-Cloudinary image URL), `optimizeImage` returns the original URL unchanged. Missing or `null` values return an empty string.
- **Current usage:** Customer-facing `ProductCard` components pass product images through `optimizeImage(imageSrc, 800)`. The default fallback image defined on the `Product` schema also points to a Cloudinary-hosted placeholder.
- **Content Security Policy:** `apps/frontend/vercel.json` permits `img-src 'self' data: https:`, allowing Cloudinary assets to load in production deployments.

---

## 4. API Documentation

### Base URL

```text
Local:      http://localhost:8080
Production: https://groupexam-fullstack.onrender.com
```

All JSON endpoints expect `Content-Type: application/json` for request bodies, except `POST /api/stripe/webhook`, which consumes a raw JSON payload for signature verification.

### Authentication and Authorization

- Authentication uses a JWT signed with `JWT_SECRET` (expires in `1h`) stored in an `httpOnly` cookie named `token` (cookie `maxAge`: 24 hours; `secure` and `sameSite: "none"` enabled when `NODE_ENV=production`).
- Protected routes validate both the JWT signature and that the user still exists in MongoDB with `isActive: true`.
- Client requests to protected endpoints must include cookies (`credentials: "include"`).
- Two roles exist:
    - `staff` - Access to staff order management and the `/staff` Socket.IO namespace.
    - `admin` - Full access, including user management, full product/ingredient listings, and product CRUD.

### Standard Response Envelope

Successful responses follow the `ApiResponse<T>` structure:

```json
{
	"success": true,
	"message": "Optional status message",
	"data": {}
}
```

Errors handled by the global error middleware return:

```json
{
	"success": false,
	"message": "Error description"
}
```

Note: Authentication middleware (`401`/`403`) and rate-limit middleware (`429`) return `{ "message": "..." }` directly without a `success` field.

---

### Authentication Endpoints (`/api/auth`)

#### `POST /api/auth/login`

Authenticates a staff or admin user and sets the `token` cookie.

- **Access:** Public
- **Request Body:**

```json
{
	"username": "admin",
	"password": "admin123"
}
```

| Field      | Type     | Required | Constraints  |
| ---------- | -------- | -------- | ------------ |
| `username` | `string` | Yes      | Min length 1 |
| `password` | `string` | Yes      | Min length 1 |

- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Logged in successfully",
	"data": {
		"username": "admin",
		"role": "admin"
	}
}
```

- **Error Responses:**
    - `400 Bad Request` - Missing required fields.
    - `401 Unauthorized` - Invalid username or password.
    - `403 Forbidden` - Account is deactivated (`isActive: false`).

---

#### `POST /api/auth/register`

Creates a new staff or admin account.

- **Access:** Admin (`requireAdmin`)
- **Request Body:**

```json
{
	"username": "staff01",
	"password": "secretpassword",
	"role": "staff"
}
```

| Field      | Type                   | Required | Constraints                                           |
| ---------- | ---------------------- | -------- | ----------------------------------------------------- |
| `username` | `string`               | Yes      | Min 4 chars, trimmed, alphanumeric (`^[a-zA-Z0-9]+$`) |
| `password` | `string`               | Yes      | Min 6 chars, trimmed, no whitespace (`^\S+$`)         |
| `role`     | `"staff"` or `"admin"` | No       | Defaults to `"staff"`                                 |

- **Response (`201 Created`):**

```json
{
	"success": true,
	"message": "Användaren registrerad",
	"user": "staff01"
}
```

- **Error Responses:**
    - `400 Bad Request` - Validation failure or username already exists.
    - `401 Unauthorized` - Missing or invalid token.
    - `403 Forbidden` - Caller is not an admin or account is deactivated.

---

#### `GET /api/auth/me`

Returns the currently authenticated user based on the `token` cookie. Responds with `Cache-Control: no-store`.

- **Access:** Authenticated (`staff` or `admin`)
- **Response (`200 OK`):**

```json
{
	"success": true,
	"data": {
		"username": "admin",
		"role": "admin"
	}
}
```

- **Error Responses:**
    - `401 Unauthorized` - Missing, expired, or invalid token, or user no longer exists.
    - `403 Forbidden` - Account is deactivated.

---

#### `POST /api/auth/logout`

Clears the `token` cookie.

- **Access:** Public
- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Logged out successfully"
}
```

---

### User Management Endpoints (`/api/users`)

#### `GET /api/users`

Returns all registered user accounts without password hashes.

- **Access:** Admin (`requireAdmin`)
- **Response (`200 OK`):**

```json
{
	"success": true,
	"data": [
		{
			"_id": "665f1a2b3c4d5e6f7a8b9c0d",
			"username": "admin",
			"role": "admin",
			"isActive": true
		}
	]
}
```

- **Error Responses:** `401 Unauthorized`, `403 Forbidden`.

---

#### `PATCH /api/users/:id`

Updates a user's role and/or active status inside a MongoDB transaction. If a user is deactivated or has their role changed, their active `/staff` Socket.IO sessions are immediately disconnected.

- **Access:** Admin (`requireAdmin`)
- **Path Parameters:**
    - `id` (`string`, required) - MongoDB ObjectId of the user.
- **Request Body:** Strict object; unknown keys are rejected, and at least one field must be provided.

```json
{
	"role": "staff",
	"isActive": false
}
```

| Field      | Type                   | Required | Constraints                       |
| ---------- | ---------------------- | -------- | --------------------------------- |
| `role`     | `"staff"` or `"admin"` | Optional | Must provide `role` or `isActive` |
| `isActive` | `boolean`              | Optional | Must provide `role` or `isActive` |

- **Response (`200 OK`):**

```json
{
	"success": true,
	"data": {
		"_id": "665f1a2b3c4d5e6f7a8b9c0d",
		"username": "staff01",
		"role": "staff",
		"isActive": false
	}
}
```

- **Error Responses:**
    - `400 Bad Request` - Invalid ObjectId or invalid/empty body.
    - `401 Unauthorized` / `403 Forbidden` - Insufficient privileges.
    - `404 Not Found` - User does not exist.
    - `409 Conflict` - Attempted to deactivate or demote the last active admin account.

---

### Menu and Product Endpoints (`/api/menu`)

#### `GET /api/menu`

Returns all products currently visible on the customer menu (`onMenu: true`), sorted by `sortOrder` ascending, with populated `ingredients`, `extras`, and `condiments`.

- **Access:** Public
- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Lyckat anrop",
	"data": {
		"meals": [
			{
				"_id": "665f1a2b3c4d5e6f7a8b9c01",
				"name": "Kokt med bröd",
				"description": "Klassisk kokt varmkorv i mjukt korvbröd med ketchup och senap.",
				"price": 25,
				"nisseQuote": "Enkel, ärlig och klar på tio sekunder – precis som förr!",
				"image": "https://res.cloudinary.com/moiyaaa9/image/upload/v1795004838/kokt_med_brod.jpg",
				"category": "meal",
				"ingredients": [
					{
						"_id": "665f1a2b3c4d5e6f7a8b9c10",
						"name": "Korvbröd",
						"role": "base",
						"price": 10,
						"allergens": ["gluten"],
						"isCustomizable": true,
						"inStock": true
					}
				],
				"extras": [],
				"condiments": [],
				"onMenu": true,
				"isLunch": false,
				"inStock": true,
				"sortOrder": 1
			}
		],
		"drinks": [
			{
				"_id": "665f1a2b3c4d5e6f7a8b9c02",
				"name": "Dumbo Original 27 cl",
				"description": "Iskall svensk chokladdryck på glasflaska – korvmojens bästa vän.",
				"price": 22,
				"nisseQuote": "En korv utan Pucko är bara en halv upplevelse.",
				"image": "https://res.cloudinary.com/moiyaaa9/image/upload/v1795004833/dumbo_original.jpg",
				"category": "drink",
				"ingredients": [],
				"extras": [],
				"condiments": [],
				"onMenu": true,
				"isLunch": false,
				"inStock": true,
				"sortOrder": 11
			}
		]
	}
}
```

---

#### `GET /api/menu/products`

Returns all products in the database regardless of `onMenu` status, sorted by `sortOrder` ascending and grouped into `meals` and `drinks`.

- **Access:** Admin (`requireAdmin`)
- **Response (`200 OK`):** Same structure as `GET /api/menu`.
- **Error Responses:** `401 Unauthorized`, `403 Forbidden`.

---

#### `GET /api/menu/ingredients`

Returns all ingredients in the database (including out-of-stock and non-customizable items).

- **Access:** Admin (`requireAdmin`)
- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Lyckat anrop",
	"data": [
		{
			"_id": "665f1a2b3c4d5e6f7a8b9c10",
			"name": "Korvbröd",
			"role": "base",
			"price": 10,
			"allergens": ["gluten"],
			"isCustomizable": true,
			"inStock": true
		}
	]
}
```

- **Error Responses:** `401 Unauthorized`, `403 Forbidden`.

---

#### `POST /api/menu/products`

Creates a new meal or drink product.

- **Access:** Admin (`requireAdmin`)
- **Request Body:**

```json
{
	"name": "Specialkorv",
	"description": "Grillad korv med brioche och tillbehör.",
	"nisseQuote": "Smakar som förr.",
	"image": "https://res.cloudinary.com/moiyaaa9/image/upload/v1795005821/produktbild_saknas.jpg",
	"category": "meal",
	"ingredients": ["665f1a2b3c4d5e6f7a8b9c10", "665f1a2b3c4d5e6f7a8b9c11"],
	"extras": ["665f1a2b3c4d5e6f7a8b9c12"],
	"condiments": ["665f1a2b3c4d5e6f7a8b9c13"],
	"onMenu": true,
	"isLunch": false,
	"inStock": true,
	"sortOrder": 17
}
```

| Field         | Type                  | Required    | Constraints / Behavior                                                                  |
| ------------- | --------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `name`        | `string`              | Yes         | Min 2 chars                                                                             |
| `category`    | `"meal"` or `"drink"` | Yes         | Determines validation and pricing logic                                                 |
| `price`       | `number` (int)        | Conditional | Min 0. Required for `drink`; auto-calculated from ingredient prices for `meal`          |
| `description` | `string`              | No          | Min 1 char                                                                              |
| `nisseQuote`  | `string`              | No          | Min 5 chars                                                                             |
| `image`       | `string`              | No          | Defaults to placeholder image URL                                                       |
| `ingredients` | `string[]`            | No          | Default `[]`. For `meal`: only `base`/`sausage` IDs, at least one `base`, no duplicates |
| `extras`      | `string[]`            | No          | Default `[]`. For `meal`: only `topping` IDs, no duplicates                             |
| `condiments`  | `string[]`            | No          | Default `[]`. For `meal`: only `condiment` IDs, no duplicates                           |
| `onMenu`      | `boolean`             | No          | Default `false`                                                                         |
| `isLunch`     | `boolean`             | No          | Default `false`                                                                         |
| `inStock`     | `boolean`             | No          | Default `true`                                                                          |
| `sortOrder`   | `number` (int)        | No          | Min 0, default `0`                                                                      |

- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Produkten skapades!",
	"data": {
		"_id": "665f1a2b3c4d5e6f7a8b9c99",
		"name": "Specialkorv",
		"description": "Grillad korv med brioche och tillbehör.",
		"price": 45,
		"nisseQuote": "Smakar som förr.",
		"image": "https://res.cloudinary.com/moiyaaa9/image/upload/v1795005821/produktbild_saknas.jpg",
		"category": "meal",
		"ingredients": [],
		"extras": [],
		"condiments": [],
		"onMenu": true,
		"isLunch": false,
		"inStock": true,
		"sortOrder": 17
	}
}
```

- **Error Responses:**
    - `400 Bad Request` - Validation error, invalid category, missing price (`drink`), duplicate ingredient IDs, invalid ingredient role, or meal missing a base ingredient.
    - `401 Unauthorized` / `403 Forbidden` - Insufficient privileges.
    - `409 Conflict` - One or more selected ingredients are out of stock.

---

#### `PATCH /api/menu/products/:id`

Updates an existing product's metadata or menu status. For `meal` products, `price` updates are ignored because meal prices are derived from ingredients.

- **Access:** Admin (`requireAdmin`)
- **Path Parameters:**
    - `id` (`string`, required) - Product ObjectId.
- **Request Body:** All fields optional.

```json
{
	"onMenu": true,
	"isLunch": true,
	"inStock": true,
	"sortOrder": 3
}
```

| Field         | Type           | Constraints                     |
| ------------- | -------------- | ------------------------------- |
| `name`        | `string`       | Min 2 chars                     |
| `description` | `string`       | Min 1 char                      |
| `nisseQuote`  | `string`       | Min 5 chars                     |
| `image`       | `string`       | Image URL                       |
| `price`       | `number` (int) | Min 0 (applied only to `drink`) |
| `onMenu`      | `boolean`      | Show/hide on customer menu      |
| `isLunch`     | `boolean`      | Include/remove from daily lunch |
| `inStock`     | `boolean`      | Product stock status            |
| `sortOrder`   | `number` (int) | Min 0                           |

- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Produkten uppdaterades!"
}
```

- **Error Responses:** `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

---

#### `DELETE /api/menu/products/:id`

Permanently deletes a product by ID.

- **Access:** Admin (`requireAdmin`)
- **Path Parameters:**
    - `id` (`string`, required) - Product ObjectId.
- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Produkten raderades!"
}
```

- **Error Responses:** `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

---

### Order Endpoints (`/api/orders`)

#### `POST /api/orders`

Validates the cart against current database stock and pricing, creates a Stripe Checkout session (in SEK), generates a daily sequential `orderNumber`, and saves the unpaid order.

- **Access:** Public
- **Request Body:** `cart` must contain at least 1 item of type `"product"` or `"custom"`.

```json
{
	"cart": [
		{
			"type": "product",
			"productId": "665f1a2b3c4d5e6f7a8b9c01",
			"quantity": 1,
			"extras": ["665f1a2b3c4d5e6f7a8b9c12"],
			"condiments": ["665f1a2b3c4d5e6f7a8b9c13"]
		},
		{
			"type": "custom",
			"name": "Nisses starka special",
			"quantity": 1,
			"ingredients": [
				"665f1a2b3c4d5e6f7a8b9c10",
				"665f1a2b3c4d5e6f7a8b9c11"
			],
			"extras": ["665f1a2b3c4d5e6f7a8b9c12"],
			"condiments": ["665f1a2b3c4d5e6f7a8b9c13"]
		}
	]
}
```

**Item Type `"product"` Rules:**

- `productId`: required; must exist with `onMenu: true` and `inStock: true`.
- `quantity`: integer `1`-`10` (default `1`).
- `extras`: up to 3 ingredient IDs allowed on that product and in stock.
- `condiments`: up to 2 ingredient IDs allowed on that product and in stock.

**Item Type `"custom"` Rules:**

- `name`: required string (min length 1).
- `quantity`: integer `1`-`10` (default `1`).
- `ingredients`: min 1; must include exactly 1 `base` and at least 1 `sausage`.
- `extras`: up to 3 `topping` ingredient IDs.
- `condiments`: up to 2 `condiment` ingredient IDs.
- All ingredients in a custom item must be unique across all arrays, have `isCustomizable: true`, and `inStock: true`.

- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Lyckades att skapa order",
	"data": {
		"_id": "665f1a2b3c4d5e6f7a8b9d01",
		"orderNumber": 1,
		"price": 95,
		"cart": [
			{
				"type": "product",
				"productId": "665f1a2b3c4d5e6f7a8b9c01",
				"name": "Kokt med bröd",
				"basePrice": 25,
				"quantity": 1,
				"baseIngredients": [
					{
						"ingredientId": "665f1a2b3c4d5e6f7a8b9c10",
						"name": "Korvbröd",
						"price": 10
					}
				],
				"extras": [
					{
						"ingredientId": "665f1a2b3c4d5e6f7a8b9c12",
						"name": "Rostad lök",
						"price": 5
					}
				],
				"condiments": [],
				"itemPrice": 30,
				"totalItemPrice": 30
			}
		],
		"status": "pending",
		"paymentStatus": "unpaid",
		"stripeSessionId": "cs_test_a1b2c3",
		"stripeCheckoutURL": "https://checkout.stripe.com/c/pay/cs_test_a1b2c3",
		"createdAt": "2026-01-01T11:00:00.000Z",
		"updatedAt": "2026-01-01T11:00:00.000Z"
	}
}
```

- **Error Responses:**
    - `400 Bad Request` - Schema error, invalid extras/condiments, duplicate ingredients, or invalid custom dish rules.
    - `404 Not Found` - Product not found, not on menu, or out of stock.
    - `409 Conflict` - A required base ingredient, extra, or condiment is out of stock.
    - `500 Internal Server Error` - Failed to create Stripe Checkout session or missing base ingredient reference.

---

#### `GET /api/orders`

Retrieves orders with optional status, payment status, and date filters.

- **Access:** Authenticated (`requireAuth` - `staff` or `admin`)
- **Query Parameters:**

| Parameter       | Type     | Description                                                                       |
| --------------- | -------- | --------------------------------------------------------------------------------- |
| `status`        | `string` | Comma-separated values: `pending`, `preparing`, `ready`, `completed`, `cancelled` |
| `paymentStatus` | `string` | Comma-separated values: `unpaid`, `paid`, `failed`, `refunded`                    |
| `startDate`     | `string` | Inclusive start date (e.g. `2026-12-14`)                                          |
| `endDate`       | `string` | Inclusive end date (e.g. `2026-12-14`; queries `< endDate + 1 day`)               |

- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Orderlista hämtad",
	"data": {
		"success": true,
		"orderslist": []
	}
}
```

- **Error Responses:**
    - `400 Bad Request` - Unknown `status` or `paymentStatus` filter value.
    - `401 Unauthorized` / `403 Forbidden`.

---

#### `PATCH /api/orders/:id`

Updates an order's kitchen status and broadcasts real-time updates to staff (`order:updated`) and the customer tracking room (`order:status`).

- **Access:** Authenticated (`requireAuth` - `staff` or `admin`)
- **Path Parameters:**
    - `id` (`string`, required) - Order ObjectId.
- **Request Body:**

```json
{
	"orderStatus": "preparing"
}
```

| Field         | Type     | Required | Allowed Values                                            |
| ------------- | -------- | -------- | --------------------------------------------------------- |
| `orderStatus` | `string` | Yes      | `pending`, `preparing`, `ready`, `completed`, `cancelled` |

- **Response (`200 OK`):**

```json
{
	"success": true,
	"message": "Order status på order 665f1a2b3c4d5e6f7a8b9d01 har satts till preparing",
	"data": {
		"_id": "665f1a2b3c4d5e6f7a8b9d01",
		"orderNumber": 1,
		"status": "preparing",
		"paymentStatus": "paid"
	}
}
```

- **Error Responses:** `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

---

#### `PATCH /api/orders/:id/confirm`

Verifies payment with Stripe and marks the order as `paid`. Safe to call multiple times (idempotent if already paid). On first confirmation, stores customer name, email, and payment method from Stripe and emits `order:new` on the `/staff` Socket.IO namespace.

- **Access:** Public (verified against Stripe session metadata)
- **Path Parameters:**
    - `id` (`string`, required) - Order ObjectId.
- **Request Body:**

```json
{
	"sessionId": "cs_test_a1b2c3"
}
```

- **Response (`200 OK`):** Returns the confirmed `Order` object inside `data` with `paymentStatus: "paid"`.

- **Error Responses:**
    - `400 Bad Request` - Missing `sessionId`, payment not yet paid in Stripe, or session metadata does not match `id`.
    - `404 Not Found` - Order not found.

---

#### `POST /api/orders/:id/confirmation-email`

Sends a plain-text order confirmation email via Brevo to the `customerEmail` recorded on a paid order. Uses a 120-second lock to prevent duplicate concurrent sends; if already sent, returns the order without resending.

- **Access:** Public (verified by matching `sessionId` against `order.stripeSessionId`)
- **Path Parameters:**
    - `id` (`string`, required) - Order ObjectId.
- **Request Body:**

```json
{
	"sessionId": "cs_test_a1b2c3"
}
```

- **Response (`200 OK`):** Returns the `Order` object inside `data` including `confirmationEmailSentAt`.

- **Error Responses:**
    - `400 Bad Request` - Order is not paid or validation failed.
    - `403 Forbidden` - `sessionId` does not match the order's `stripeSessionId`.
    - `404 Not Found` - Order not found.
    - `500 Internal Server Error` - Order has no email address, Brevo environment variables are missing, another send attempt is in progress, or Brevo returned an error.

---

### AI Dish Generator Endpoint (`/api/ai`)

#### `POST /api/ai`

Uses Groq (`openai/gpt-oss-20b`) with structured JSON output to generate a custom hot dog dish from currently available, customizable ingredients. Validates the generated dish server-side (1 `base`, at least 1 `sausage`, max 3 `topping`, max 2 `condiment`) and calculates the total price.

- **Access:** Public
- **Rate Limit:** 3 requests per IP address per 60 seconds (`429 Too Many Requests` when exceeded).
- **Request Body:**

```json
{
	"message": "En stark korv i brioche med ost och rostad lök"
}
```

| Field     | Type     | Required | Constraints |
| --------- | -------- | -------- | ----------- |
| `message` | `string` | Yes      | Min 1 char  |

- **Response (`200 OK` - Fulfilled):**

```json
{
	"success": true,
	"message": "Lyckades att generera maträtt",
	"data": {
		"name": "Nisses heta brioche",
		"description": "Kryddig chorizo i briochebröd med smält cheddarost och rostad lök.",
		"price": 55,
		"ingredients": [
			{
				"_id": "665f1a2b3c4d5e6f7a8b9c10",
				"name": "Briochebröd",
				"role": "base",
				"price": 15,
				"allergens": ["gluten", "lactose", "egg"],
				"isCustomizable": true,
				"inStock": true
			},
			{
				"_id": "665f1a2b3c4d5e6f7a8b9c11",
				"name": "Chorizo",
				"role": "sausage",
				"price": 25,
				"allergens": [],
				"isCustomizable": true,
				"inStock": true
			}
		],
		"extras": [
			{
				"_id": "665f1a2b3c4d5e6f7a8b9c12",
				"name": "Smält cheddarost",
				"role": "topping",
				"price": 10,
				"allergens": ["lactose"],
				"isCustomizable": true,
				"inStock": true
			},
			{
				"_id": "665f1a2b3c4d5e6f7a8b9c13",
				"name": "Rostad lök",
				"role": "topping",
				"price": 5,
				"allergens": ["gluten"],
				"isCustomizable": true,
				"inStock": true
			}
		],
		"condiments": []
	}
}
```

- **Response (`200 OK` - Request Cannot Be Fulfilled):**

```json
{
	"success": true,
	"message": "Kunde inte uppfylla kundens önskemål",
	"data": {
		"canFulfill": false,
		"explanation": "Vi har tyvärr inga tillgängliga ingredienser som matchar önskemålet."
	}
}
```

- **Error Responses:**
    - `400 Bad Request` - Missing or empty `message`.
    - `429 Too Many Requests` - Rate limit exceeded (`{ "message": "För många förfrågningar. Försök igen om en stund." }`).
    - `500 Internal Server Error` - Empty AI response or invalid ingredient combination returned by the model.

---

### Stripe Webhook Endpoint (`/api/stripe/webhook`)

#### `POST /api/stripe/webhook`

Receives Stripe webhook events using a raw JSON body (`express.raw({ type: "application/json" })`) and verifies the `stripe-signature` header using `STRIPE_WEBHOOK_SECRET`.

- **Access:** Stripe Webhook (signature-verified)
- **Handled Event Types:**
    - `checkout.session.completed`
    - `checkout.session.async_payment_succeeded`
- **Behavior:** When `session.payment_status === "paid"`, extracts `session.metadata.orderId` and invokes `confirmOrder(orderId, session.id)`. All other events or unpaid sessions are acknowledged with `200 OK`.
- **Responses:**
    - `200 OK` - Event processed or ignored.
    - `400 Bad Request` - Missing or invalid `stripe-signature` header.
    - `500 Internal Server Error` - `STRIPE_WEBHOOK_SECRET` not configured, missing `metadata.orderId`, or confirmation failure.

---

### Real-Time API (Socket.IO)

The Socket.IO server shares the backend HTTP server (`http://localhost:8080`) and exposes two namespaces:

#### Customer Namespace (`/orders`)

- **Access:** Public (no authentication required)
- **Client to Server Events:**
    - `order:track` - Payload: `orderId: string`. Joins the socket to room `order-{orderId}`.
- **Server to Client Events:**
    - `order:status` - Emitted to room `order-{orderId}` when staff updates the order's status.

```json
{
	"orderId": "665f1a2b3c4d5e6f7a8b9d01",
	"orderNumber": 12,
	"status": "ready"
}
```

#### Staff Namespace (`/staff`)

- **Access:** Authenticated (`token` cookie verified on handshake; user must be active)
- **Server to Client Events:**
    - `order:new` - Payload: `Order`. Broadcast to all connected staff sockets when a customer order is confirmed as paid.
    - `order:updated` - Payload: `Order`. Broadcast to all connected staff sockets when an order's status changes.

---

### Shared Data Models and Enums

#### Enums

| Enum                   | Values                                                              |
| ---------------------- | ------------------------------------------------------------------- |
| `PRODUCT_CATEGORIES`   | `"meal"`, `"drink"`                                                 |
| `INGREDIENT_ROLES`     | `"base"`, `"sausage"`, `"condiment"`, `"topping"`                   |
| `INGREDIENT_ALLERGENS` | `"gluten"`, `"lactose"`, `"egg"`                                    |
| `ORDER_STATUSES`       | `"pending"`, `"preparing"`, `"ready"`, `"completed"`, `"cancelled"` |
| `PAYMENT_STATUSES`     | `"unpaid"`, `"paid"`, `"failed"`, `"refunded"`                      |
| `User.role`            | `"staff"`, `"admin"`                                                |

#### `Ingredient`

```ts
interface Ingredient {
	_id: string;
	name: string;
	role: "base" | "sausage" | "condiment" | "topping";
	price: number;
	allergens: ("gluten" | "lactose" | "egg")[];
	isCustomizable: boolean;
	inStock: boolean;
}
```

#### `Product`

```ts
interface Product {
	_id: string;
	name: string;
	description?: string;
	price: number;
	nisseQuote?: string;
	image: string;
	category: "meal" | "drink";
	ingredients: Ingredient[];
	extras: Ingredient[];
	condiments: Ingredient[];
	onMenu: boolean;
	isLunch: boolean;
	inStock: boolean;
	sortOrder: number;
}
```

#### `Order` and `ItemSnapshot`

```ts
interface IngredientSnapshot {
	ingredientId: string;
	name: string;
	price: number;
}

interface ItemSnapshot {
	type: "product" | "custom";
	productId?: string;
	name: string;
	basePrice: number;
	quantity: number;
	baseIngredients: IngredientSnapshot[];
	extras: IngredientSnapshot[];
	condiments: IngredientSnapshot[];
	itemPrice: number;
	totalItemPrice: number;
}

interface Order {
	_id: string;
	orderNumber: number;
	customerName?: string;
	customerEmail?: string;
	price: number;
	cart: ItemSnapshot[];
	status: "pending" | "preparing" | "ready" | "completed" | "cancelled";
	paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
	paymentMethod?: string;
	confirmationEmailSentAt?: string;
	confirmationEmailSendingUntil?: string;
	stripeSessionId: string;
	stripeCheckoutURL: string;
	createdAt: string;
	updatedAt: string;
}
```

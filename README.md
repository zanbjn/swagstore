# SwagStore

SwagStore is a Node.js MVC demo store using Express, Handlebars, JSON file storage and Jest tests.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Demo accounts

Staff account:

- Email: `staff@swagstore.test`
- Password: `Staff@123`

New accounts registered from the UI are created as `customer` accounts.

## Staff features

- Staff-only dashboard at `/staff`
- Create, read, update and delete products
- Create orders for customers
- Customer users cannot access staff routes

## Testing

```bash
npm test
npm run test:coverage
```

The test suite covers models, controllers, routes, cart, checkout, customer auth and staff permissions.

## CI/CD

GitHub Actions workflow is stored in `.github/workflows/ci.yml`.

It runs:

- JavaScript syntax check
- Jest tests with coverage on Node.js 18, 20 and 22
- Build/start verification
- Release archive artifact
- Deploy placeholder for Render, Railway or Netlify

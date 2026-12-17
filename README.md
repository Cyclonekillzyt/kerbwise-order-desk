# Kerbwise Order Desk

## Project overview

Kerbwise Order Desk helps shops manage all incoming orders from just one place. You can search for orders, filter them by status, sort and navigate through the order list, view order details and mark only paid orders as fulfilled.

The app also supports automatic updates, Excel exports and dark mode. It is designed to make handling orders easier and faster, with keyboard support so you don't have to touch a mouse.

## Tech stack

- Next.js
- React
- TypeScript
- CSS Modules
- Node.js
- SheetJS (`xlsx`) for Excel export
- Vitest and React Testing Library for unit and component tests
- Playwright for end-to-end tests

## Getting started

### 1. Cloning and installing

From your terminal:

```bash
git clone https://github.com/Cyclonekillzyt/kerbwise-order-desk.git
cd kerbwise-order-desk
npm install
```

Everything should be setup now.

### 2. Adding environment variables

First create a `.env.local` file in the project root:

Then add:

```bash
ORDERS_API_URL=http://localhost:4000
ORDERS_API_KEY=<key from desk-api-notes.md>
```

### 3. Starting orders API

To start the mock api on calm mode:

```bash
node orders-server.js
```

The api listens on port 4000.

It keeps data in memory, so restarting it resets the orders.

To simulate a real day at the shop:

```bash
node orders-server.js --real
```

### 4. Starting the app

In a second terminal run:

```bash
npm run dev
```

To start the next.js app.

The web app will load on `http://localhost:3000`.

Open `http://localhost:3000` in your web browser of choice.

## Using the app

Using the app is easy, here is a simple guide:

### Find an order

- **Searching:** type a customer name or order number into the search box. The result will be updated. You can use the enter button to submit your search. A barcode scanner that sends Enter works too.

- **Filtering:** you can choose New, Paid, Fulfilled or Cancelled from the status dropdown. It filters and returns only orders that match your selected filter. Unfortunately you can you only use one filter at a time.

- **Sort:** the sorting buttons are right next to the **Date** or **Total** column heading. Click the header to sort one way (either asc, desc). Click it again to reverse the order.

- **Pages:** the table is capped at 25 orders at a time. You can use the **Previous**, and the **Next** buttons for navigation or you can type a page number and you will be navigated swiftly to that page if it exists.

### Fulfil an order

1. Select an order to open its details. You will see the items, total, address and notes.
2. Once the order is packed, click **Mark as fulfilled** to fulfil the order.

The button only appears for paid orders, to prevent accidentally filling unpaid orders.

If someone else changes the order while you have it open, the app will show a message and update the details with the most latest and accurate information.

### Updates

The app checks for changes every 12 seconds to check for any new orders.

If a new order comes in, you will see a message notifying you.

### Export to Excel

Select **Export to Excel** to download your orders as an Excel file.

It exports all orders that match your current search and status filter, not just the orders on the current page.

### Dark mode

You can use **Toggle dark mode** in the sidebar to switch between light and dark mode.

Your choice is saved in your browser, so you don't have to change it every time you open the app.

## Privacy

Customer phone numbers are removed on the server and are never sent to the browser.

The API key also stays on the server and is not exposed to the browser.

## Running tests

To run the unit and component tests, run:

```bash
npm run test
```

To run the end-to-end tests, first install Chromium:

```bash
npx playwright install chromium
```

Then run:

```bash
npm run test:e2e
```

Make sure you stop any running app and mock API before running the tests. Playwright starts its own.

## Known limitations

- There is no sign-in, so anyone who can access the app can view and fulfil orders.
- Changes may take 12 seconds or more to appear.
- On smaller screens, the table scrolls sideways.

## Troubleshooting

Here are a few common problems and how to fix them:

- **Orders are not loading:** Make sure the mock API is running on port 4000. Also check that your `.env.local` file has the correct API URL and key.

- **The app cannot connect to the API:** Check that `orders-server.js` is running and restart it if necessary.

- **Fulfil button is not showing:** Only paid orders can be fulfilled. Check the order status.

- **Changes are not showing:** The app checks for updates every 12 seconds. You can wait a little or refresh the page.

- **Excel export is not working:** Make sure your browser allows downloads and try again.

- **Tests are failing:** Make sure you have installed the dependencies using `npm install`. For end-to-end tests, also make sure Chromium is installed.

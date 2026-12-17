# Decisions: Testing Kerbwise Order Desk Against Real-World Conditions

## Summary

In calm mode the mock API returned clean data, therefore all my formatting utilitise worked perfecfly. The data was uniformed so i built expecting that consistency, which was a mistake i would soon realise. Switcing to `--real` mode  introduced some unforseen behaviour, the api behaved like it would on a busy shop day, so data was messy , formats were inconsistent , and a failed to get some pages from time to time. Almost all the problems i faced after switching to `--real` mode came from one issue: **the API did not send uniform data, so the app had to conpensate and format the data before displaying it.**

The issues are listed below by how much money i think each problem could have cost the company, going from the highest to the lowest.

---
## 1. Order totals did not always conform to the type number

**What happened.** The data.json given in the challenge led me to believe that the type of order total would be number. To my surprise that was not so, some totals came back as strings, and others were formatted strings. The formatter `formatCurrency` i built assumed the type of number, so some totals were displayed as "£NaN".

**Why it costs money.** If the staff cannot see the order total they cannot fulfil the orders, which could spell disaster. All the work for the day could grind to a hault as staff would be confused as to weather the orders were paid or not even thought its status could be paid.

**How I fixed it.** The currency formatter now accepts a number or a string and formats accordingly. For strings it removes thousands separators and converts it to a number. If the result is a real number, it displays as currency; if not, it shows "Unavailable" instead of "NaN".

**Why this approach.** Showing "Unavailable" is honest and is easier to understand for a non-technical person than NAN. Guessing a value in this situation would be even worse. And trying to calculate it in code could add another point of failure which just raises complexity

---

## 2. Order status did not always conform to a single case

**What happened.**  Just like the first issue, my functions `getPaymentStatus` and `getFulfilmentStatus` were naive and made comparison thinking every status conformed to a single case. That was not the case as API sent the same status in different cases: `PAID`, `paid`, `Paid`, and likewise `fulfilled`. This caused two bugs:

- I fulfilled an order and the server confirmed its status to be fulfilled, but the table still showed it's payment as "Paid" and fulfillment as  "Not fulfilled".
- Orders could be paid but could not be fulfilled due to the check in the .

**Why it costs money.** Paid orders that can't be fulfilled don't ship, which means unhappy customers , bad reviews and refunds. A table that shows the wrong fulfilment invites staff to try and fulfil an already fulfilled, which was wastes the staff's time and is simply annoying .

**How I fixed it.** Every status comparison is now case-insensitive (the value is lowercased before it is checked). This applies to  all three functions `getPaymentStatus` , `canFulfil` , `getFulfilmentStatus` and the server-side check that blocks fulfilling unpaid orders.

**Why this approach.** One rule applied everywhere is safer than listing every spelling the API might send. An unknown status is never treated as paid.

---

## 3. The server sometimes dropped, and pages stopped loading

**What happened.** While moving through the pages, the server would sometimes drop , the page would fail to load and would return an error message . At first the only fix was refreshing the whole page.

**Why it costs money.** A blank page during busy work hours will slow down fulfilment, costing precious work hours, also staff may work from old information.

**How I fixed it.** The app now polls the API every 12 seconds and reloads in the background, so it recovers by itself once the server back and running. Background refreshes fail quietly and don't replace the table with an error, so even if a background refresh fails staff can keep working with the info they current have.


---

## 4. Dates came in two formats

**What happened.** Just like in some of the previous issues, my date formatter `formatDate`was naive in the beginning. In expecting only ISO date strings my formatter all the dates as ISO which led to some strange errors , like some orders showing dates in 1970s. upon investigation i found out that the API also sent Unix timestamps.

**Why it costs money.** A wrong date makes an order look decades old and makes you wonder if the order is actually correct and weather it is safe to fulfil.

**How I fixed it.** The date formatter now detects whether the value is an ISO string or a Unix timestamp and converts accordingly. Anything unreadable shows "Unavailable".

---

## 5. Customer names were messy and distorted the table

**What happened.** upon switching to `--real` mode i found the customer column's on some pages to be streched out making the whole table look messy. Some name were very long, some contained hyphens and some had extra spaces. Because the column grew to fit the name, one long name could stretch the whole table.

**Why it costs money.** Mostly it doesn't. It is a usability problem, but a hard-to-scan table slows staff down.

**How I fixed it.** I introduced a formatter `formatCustomerName` which turned unwanted characters into spaces, then extra spaces were collapsed,then the result was trimmed. Long names are now collapsed in the table, and i introduced a tooltip for every name to show the full name on hover.

---

## What I chose not to fix

### A. The server dropping requests

**The problem.** The API sometimes failed to return data, and the page would not load.

**What I could have done.** Retry the request automatically every time it failed, until the data came back.

**Why I chose not to.** If the failure was not temporary (for example, the server was down or something was genuinely broken), the app would keep sending the same request and getting the same failure, without fixing anything. That puts needless load on an API that is already struggling. Fixing the cause would also have meant changing the backend, which is outside what I was asked to build.

**What the app does instead.** It already re-fetches every 12 seconds, so it recovers on its own once the server is healthy again, with no retry storm.

**Risk I am accepting.** During an outage, staff may see an error or stale data for up to 12 seconds after the server comes back.

**What would make me fix it.** If drops turned out to be frequent and short-lived, I would add a limited retry, such as a few attempts with increasing delays, instead of retrying forever.

### B. The backend cannot tell the front end that new orders have arrived

**The problem.** The API has no way to push a notification when a new order comes in, so the app cannot know about it unless it asks.

**What I did.** I made the app poll: every 12 seconds it asks the API for the latest data, updates the table, and shows a "New order received." message when the total goes up.

**What I could have done.** Change the API to send updates itself (for example with webhooks or a live connection), so the app would hear about orders immediately instead of checking on a timer.

**Why I chose not to.** It would have added a lot of complexity. It would also have made my version of the API different from the one other people will test the app against, so the app could break for them.

**Risk I am accepting.** A new order can take up to 12 seconds or more to appear, so staff could be slightly behind during a busy period. The app also makes repeated requests even when nothing has changed.

**What would make me fix it.** If the shop's volume grew enough that a 12-second delay caused missed or double-handled orders, push updates would become worth the extra complexity.



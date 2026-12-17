# PR Review: Add the order panel with a packing note and the packing slip

**Author:** Kwesi
**Decision: Request changes. Blocked until points 1 to 6 are fixed.**

Kwesi, Your panel is a really good idea and the keyboard shortcuts implementation will help the packers alot in their work, but I cannot merge it until some critical issues are fixed. The issues are listed below.

---

## 1. The rendered panel total is incorrect

From the browser log:

```
13:02:11 GET /orders/ord_2265 -> 200 (3 lines, total £160.90)
13:02:11 render: panel total £241.35
```

You can clearly see that the api returns a total of £160.90 but your panel shows £241.35 which is inconsistent. You panel total is about 1.5 times higher than your the api's total which seems to indicate that the quantities are being counted twice.
Your code does this:

```tsx
l.lineTotal * l.qty;
```

But quantity is already included `lineTotal`. Your panel also calculates the total with `reduce` instead of using the API's `order.total`. which may be causing the issue

**What to do:** show every line's `lineTotal` exactly as it is there is no need to calculate, also spare yourself the trouble and use the total given by the api, lets make that the source of truth. consider formatting the total, because sometimes totals may arrive as strings such as `"1,065.90"`, which would cause your panel to display "£NaN" as the total.

**What to take from this:** always check if the server has worked out the numbers, if it has don't waste your time to do it again.

---

## 2. Customer notes are rendered as live HTML which raises XSS concerns.

In your code, you do this:

```tsx
<p dangerouslySetInnerHTML={{ __html: order.notes }} />
```

`order.notes` is written by customers which would be fine expect for the fact that you use `dangerouslySetInnerHTML` on the p element which turns off React's built-in protection. Now anyone who places an order can put code in the note, and this could could be malicious, remember never trust the client.This just opens the app to stored XSS attacks.

**What to do:** please render it as a plain text.

**What to take from this:** only use `dangerouslySetInnerHTML` on text you wrote yourself and when it is absolutely necessary.Never trust the client and never use `dangerouslySetInnerHTML` on anything a customer or an API sends.

---

## 3. The slip prints the customer's phone number

In your code, you do this:

```tsx
<p>
  {order.customerName} · {order.phone}
</p>
```

If your panel conforms to the exact rules used in this coding challenge, exposing customers phone numbers would be a breach of privacy. Customers phone numbers should be deliberately kept out of the browser.

**What to do:** remove `order.phone` from the slip and better yet ensure customers phone number never reach the browser.

**What to take from this:** before showing a field, ask whether this person needs it for this job and whether it would break any rules. A breach of privacy could lead to an unwanted lawsuit.

---

## 4. Enter prints the slip everytime its pressed, and listeners pile up

In your code, you do this:

```tsx
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') window.print()
  ...
})
```

- This fires everytime Enter is pressed, so even when you are typing in the textarea and you press Enter for a new line a slip will be printed.
- The listener is added but never removed and it piles up. Every order opened adds another listener, so when Enter is pressed again it prints more than once. This is shown in the log where we can have `key: Enter -> window.print() x4`.

**What to do:** add a `removeEventListener` after the effect is done so it doesnt pile up, also dont run the function if the focus is in the textarea.

**What to take from this:** anything you add to `window` must be removed when the component goes away.

---

## 5. Only one test, and it catches nothing

In your code, you do this:

```tsx
test("renders", () => {
  const { container } = render(<OrderPanel id="ord_2201" onClose={() => {}} />);
  expect(container).toMatchSnapshot();
});
```

`getOrder` isn't mocked, so your test might snapshots "Loading…" and never reaches the lines, total, note, slip or keyboard handling. Also your test is too shallow. One test is never enough for an project, this test passes even though all these bugs exist.

**What to do:** mock `getOrder` and add tests that check:

- the panel's total is equal to the API's total
- a note containing `<img src=x onerror=...>` appears as text and not as an element
- no customer phone number is present on the web browser
- eventlisteners are cleaned up after use
- Enter inside the textarea does not print

**What to take from this:** test your code properly, "Trust me bro it works on my laptop" isn't evidence.

## 6. Notes never reach packers

In your code, you do this:

```tsx
function saveNote(text: string) {
  setNote(text);
  localStorage.setItem("note-" + id, text);
}
```

The PR description says packers can leave a note for each other, and the log confirms it doesn't work across devices. A note saved on the laptop at `13:02:40 ` for order `2265` was missing when order `2265` was checked on the phone at `13:20:11`. Because saveNote writes to localStorage on one browser, other packers and devices never see what was typed.

**What to do:** save every note on the backend so that you can load them on any device.

**What to take from this:** browser storage only lives on one device. if multiple people or devices need to see data, please put it on a server.

---

## Summary

| #   | Issue                                                               | Risk     |
| --- | ------------------------------------------------------------------- | -------- |
| 1   | The rendered panel total is incorrect                               | High     |
| 2   | Customer notes are rendered as live HTML which raises XSS concerns. | Critical |
| 3   | The slip prints the customer's phone number                         | High     |
| 4   | Enter prints the slip everytime its pressed, and listeners pile up  |
| 5   | Only one test, and it catches nothing                               | Medium   |
| 6   | Notes never reach packers                                           | Medium   |

I'm happy to review again once 1 to 6 are fixed and the tests cover them.

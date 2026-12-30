# Requirements and acceptance criteria: marketing-bookmarketing-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md`, the code and the behaviour that the
tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

Tests in `e2e/` run in a browser; `npm test` starts them through `tests/browser-workflows.test.ts`.

## Acceptance criteria

### AC-01 First view

- **Given / when:** A visitor opens `/`.
- **Then:** The page says what the tool is for, opens the first campaign file with nothing logged, marks the first move as next, and says the campaign files are synthetic studies and not live analytics.
- **Checked by:**
  - `tests/home.test.tsx`: "opens the first campaign file with nothing logged and the synthetic-data notice"
  - `tests/home.test.tsx`: "says what the tool is for before the campaign title"

### AC-02 Pick a campaign

- **Given / when:** The visitor picks one of the three campaign files.
- **Then:** That campaign's title opens. The overview shows each file's status, moves logged and next move, and each file keeps its own progress while the visitor switches.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "lists every campaign with its status, moves logged and next move, and opens one on click"
  - `tests/home-interaction.test.tsx`: "each campaign keeps its own progress"
  - `e2e/desk.e2e.ts`: "each campaign keeps its own progress while you switch"

### AC-03 Log the next move

- **Given / when:** The visitor presses "Log next move".
- **Then:** The first open move is marked as logged, the progress bar and the overview follow, and the status line names what comes next. When all three are logged the button is disabled and says so.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "Log next move logs in order, announces the next one, and stops when all are logged"
  - `e2e/desk.e2e.ts`: "log the moves one by one: status, progress bar, overview and sidebar agree"

### AC-04 Any move can be ticked or unticked

- **Given / when:** The visitor ticks or unticks the box of a move.
- **Then:** Only that move changes: ticking logs it even out of order, unticking puts it back, and the status line says which.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "checkboxes log and unlog any move"
  - `e2e/desk.e2e.ts`: "ticking out of order moves nothing else; unticking puts a move back"

### AC-05 Reset with Undo

- **Given / when:** The visitor presses "Reset file", once or for several files in a row.
- **Then:** The logged moves of that file are cleared. For about 6 seconds after the latest reset one Undo brings back everything that was cleared, then the message closes; it stays while it has keyboard focus and starts a new 6 seconds when focus leaves. Escape closes it while focus is inside it.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "is disabled with nothing logged, offers Undo, and the toast closes on its own and on Escape"
  - `tests/home-interaction.test.tsx`: "consecutive resets restore together with one Undo"
  - `e2e/desk.e2e.ts`: "Reset file and Undo: one reset, two resets in one batch, and the toast timing out"

### AC-06 Nothing is kept

- **Given / when:** The visitor logs a move and reloads the page.
- **Then:** The page starts clean with nothing logged.
- **Checked by:**
  - `e2e/desk.e2e.ts`: "nothing is saved: a reload starts clean"
- **Not caught by a test:** a network call added later. Look for one by hand in the review.

### AC-07 Keyboard reset and Undo

- **Given / when:** A visitor uses the keyboard to log, reset and undo.
- **Then:** Enter presses the buttons. A reset moves focus to Undo, and after Undo or Escape focus goes to a button that still works.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "keyboard remove focuses Undo; Undo returns to Reset file, Escape to Log next move"
  - `e2e/desk.e2e.ts`: "keyboard only: reset by Enter lands on Undo, Escape closes it and focus is kept"

### AC-08 Unknown address

- **Given / when:** A visitor opens an address that does not exist.
- **Then:** The answer is status 404 with a page that has a heading and shows without errors or sideways scrolling.
- **Checked by:**
  - `e2e/desk.e2e.ts`: "security headers, and a real 404 page"
  - `e2e/desk.e2e.ts`: "it renders without errors or sideways scrolling"

### AC-09 Framing and referrer

- **Given / when:** A browser loads a page of this site.
- **Then:** The headers stop content type guessing, send only the origin to other sites (nothing from HTTPS to HTTP), and let only the site's own address, bookchaowalit.com and its subdomains show the site in a frame.
- **Checked by:**
  - `e2e/desk.e2e.ts`: "security headers, and a real 404 page"

### AC-10 Error reports carry no request or user data

- **Given / when:** The page or the server fails.
- **Then:** With no Sentry address, reporting is switched off. With one: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter. Errors raised inside the SDK itself skip it too. Local variables in exception stack frames are also removed.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "scrubEvent removes local variables from stack frames"

### AC-11 Query strings are cut from error reports

- **Given / when:** An error carries an address with a `?` or `#` part.
- **Then:** Addresses in the message and in stack file names lose their query. A word in free text that is only `?word` or `#word`, with no `=`, stays. An error in a server request keeps the request method and route. Of the contexts only those about the platform (system, runtime, browser, device, app) are kept, unchanged.
- **Checked by:**
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"
  - `tests/sentry.test.ts`: "strips queries from the top-level message, logentry and fingerprint of a thrown string"
  - `tests/sentry.test.ts`: "strips a query glued to a bare word with no scheme or leading slash"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `PRODUCT.md` answers 200 and shows the change.

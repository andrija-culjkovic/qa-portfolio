# Atelje Čuljković · QA portfolio

**Scope**  •  [FirstWebExam](https://github.com/andrija-culjkovic/FirstWebExam)  •  30 December 2026

The review covers navigation, accessible form markup, client-side interactions and HTTP responses for a Serbian-language static website. The contact form is a local demo. No messages or personal data were sent. No production site was tested.

## Evidence

| Layer | Executed | Method | Result |
|---|---:|---|---|
| HTML and CSS | 6 | Markup and stylesheet assertions | 6 passed |
| Interaction logic | 5 | Original JavaScript in Node with test doubles for DOM events | 5 passed |
| HTTP | 5 | Local Python HTTP server and the collection's assertions in a small Node runner | 5 passed |
| Browser and device | 10 | Manual scenarios below | Pending |

See [results.txt](results.txt) for the run log. Passing these checks does not establish visual correctness, actual keyboard operation or screen-reader behavior. The collection was checked using the included runner. A run in the Postman app remains pending. This is an HTTP collection for static resources. The site has no backend API.

## Reproduce

Use Node.js 22 or newer and Python 3. Place a local copy of FirstWebExam beside the qa-portfolio repository. Run from this folder.

```sh
node tests/checks.cjs ../../FirstWebExam
python3 -m http.server 8765 --bind 127.0.0.1 --directory ../../FirstWebExam
```

In another terminal run `node tests/http.cjs` from the QA folder. Alternatively, import `Atelje.postman_collection.json` into Postman and run the five requests in order. The collection targets 127.0.0.1 on port 8765. No credentials or third-party requests are needed. Stop the local server with Ctrl+C.

The tests are specific to the reviewed snapshot. Static checks use text matching and may need updating when formatting changes. HTTP tests use a local server with the original HTML, CSS and JavaScript. Media assets are outside their scope.

| File | Reviewed Git blob |
|---|---|
| index.html | 4a1d2e9511c82c39d9abcdde154bc260ad497248 |
| css/style.css | 66532493c1791e65841d82b289c632601f641571 |
| js/script.js | 51e012e420080e9f697fdbe5a482039bb65e7e83 |
| README.md | 2fc6be4ff1fedc324152b3b979335b729d28f286 |

## Findings

### Q01 · Mobile gallery layout differs from the README

**Low priority · Documentation discrepancy confirmed by source review.**

The README describes two gallery columns on phones. In css/style.css, the rule under max-width 768px changes the gallery to a column flex layout. To confirm visually, compare widths 768 and 769 CSS pixels with four artworks loaded. Decide which layout is intended, align the documentation or CSS, then repeat M04. No visual result is claimed here.

### Q02 · Previous success feedback can survive a form edit

**Medium priority · Reproduced with simulated events. Browser confirmation pending.**

Trigger the valid demo submit handler, then edit a field and make the email invalid. The test double retains the old confirmation after input, change and invalid events. The script updates the status on submit only. A person could interpret the old message as validation of their new draft. Suggested behavior is to clear stale feedback on the first edit and show it again after the next valid submission. Retest with M08 and M09.

## Manual test design

Use only synthetic contact details. Start with a fresh page for each case. All ten cases are pending.

| ID | Priority | Steps | Expected result |
|---|---|---|---|
| M01 | High | At 390 px, open the navigation using Enter, then press Escape. | The menu closes, focus returns to the toggle and the expanded state becomes false. |
| M02 | High | On mobile select Galerija from the menu. | The menu closes and the gallery heading is visible below the sticky header. |
| M03 | Medium | Open the mobile menu, resize to 1024 px, then back to 390 px. | Desktop navigation appears, and the mobile menu starts closed on return. |
| M04 | Medium | Compare 375, 768 and 769 px. Scroll through all four gallery entries. | No clipped art or captions. Record column counts to resolve Q01. |
| M05 | High | Leave name, email and message blank. Submit. | Required fields block submission. No success appears. |
| M06 | High | Enter Ana Test, invalid email ana@ and message Test. Submit. | The email field is invalid and no success message appears. |
| M07 | High | Enter Ana Test, ana@example.org and Čačak. Leave phone and service empty. Submit while monitoring requests. | Confirmation states that no data was sent. No network submission occurs. |
| M08 | Medium | After M07 change the message. | Previous validation feedback clears. Check Q02. |
| M09 | Medium | After M07 remove the email, submit, correct it and submit again. | No stale success during the invalid state. One fresh confirmation after correction. |
| M10 | Medium | At 320 px inspect all price rows and the contact form, then repeat at 200% zoom. | All controls remain reachable, table content can be read and the page has no unintended horizontal scroll. |

## Risk and follow-up

Prioritize the form and keyboard checks before the visual gallery issue. Test in a desktop browser and on a physical phone. Supply the browser version, viewport, observed result and screenshot before closing either finding. Placeholder social links are a documented demo limitation.

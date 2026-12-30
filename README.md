# QA portfolio · Two web projects

[Quick start in Serbian](POCETAK.md) · [Atelje test cases](atelje/README.md) · [Aftermarket defect report](shop/README.md)

A practical review of two student websites. The tests focus on what can go wrong for a visitor, from a stale vehicle selection to an incorrect price in a parts catalogue. Tests and documentation were prepared with AI assistance. The original websites live in separate repositories.

## Results · 30 December 2026

| Project | Tested | Outcome |
|---|---|---|
| [Atelje Čuljković](https://github.com/andrija-culjkovic/FirstWebExam/tree/7fee1462377489960b7ab33d4b527892257e9beb) | Markup, CSS, navigation, demo contact form, local HTTP | [16 passed](atelje/results.txt) |
| [Aftermarket](https://github.com/andrija-culjkovic/Introduction-to-Databases-Project/tree/55d0a711f426ba6409ec03762b8e4df549f9483d) | Model selection, cart request, filters and data integrity | [9 passed and 1 failed](shop/results.txt) |

**DB01** found five incorrect associations in a model of the sample data. For example, a Nissan 370Z picked up an extra €3,500 brake option. Its source row specifies €2,600. [See the exact records, reproduction and candidate correction.](shop/README.md)

The runs used Node.js 24, local test doubles, a temporary HTTP server and an in-memory SQLite model. Six additional Playwright cases and four shop Postman requests are provided for a live local environment. Browser execution, PHP/MySQL integration and execution inside Postman are pending.

## Reproduce the source checks

Use Node.js 24. Run these commands from a new parent folder. The two website folders are read-only inputs.

~~~sh
git clone https://github.com/andrija-culjkovic/qa-portfolio.git
git clone https://github.com/andrija-culjkovic/FirstWebExam.git
git clone https://github.com/andrija-culjkovic/Introduction-to-Databases-Project.git
git -C FirstWebExam checkout --detach 7fee1462377489960b7ab33d4b527892257e9beb
git -C Introduction-to-Databases-Project checkout --detach 55d0a711f426ba6409ec03762b8e4df549f9483d
cd qa-portfolio
node run.cjs
~~~

The command runs 20 baseline checks and DB01. Exit code 1 is expected for DB01 on the pinned shop version. A real failure stays visible. The [five local HTTP checks](atelje/README.md) run separately. The two Postman collections use local addresses only.

## Browser coverage

Start the Atelje server per its guide. For shop tests use an isolated local shop with sample data on port 8080 or set SHOP_URL. The original shop setup SQL deletes and recreates its database. Never run that script on a database you need. This repository does not import it.

~~~sh
python -m pip install playwright
python -m playwright install chromium
python -m unittest -v browser_tests.Atelje
python -m unittest -v browser_tests.Shop
~~~

[Browser checks](browser_tests.py) use fresh sessions, a 390 px viewport and synthetic data. They never purchase items or send a contact message to a real recipient.

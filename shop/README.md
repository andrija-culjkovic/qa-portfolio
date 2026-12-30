# Aftermarket · catalogue and cart

[Source snapshot](https://github.com/andrija-culjkovic/Introduction-to-Databases-Project/tree/55d0a711f426ba6409ec03762b8e4df549f9483d) · [Test log](results.txt) · [Original shop tests](https://github.com/andrija-culjkovic/Introduction-to-Databases-Project/tree/55d0a711f426ba6409ec03762b8e4df549f9483d/qa)

## DB01 · Product matches cross prices and categories

**Open · high priority for catalogue correctness.** Reproduced in a local SQL model. The live PHP and MariaDB path is pending. No checkout is involved.

**Expected.** Each vehicle receives only the price and category in the source row for that part.

**Reproduction.** Run the root test command. The test reads 140 sample rows from [the SQL fixture](https://github.com/andrija-culjkovic/Introduction-to-Databases-Project/blob/55d0a711f426ba6409ec03762b8e4df549f9483d/SQLkodSaInsertom.sql#L184). It builds an in-memory SQLite table and projects unique product tuples. It removes trailing spaces from part names to handle the extra space on line 75. This yields 95 products, 33 brand/model combinations and 10 categories. It then models the name-only join and compares every linked price and category to the input. The setup script is never executed.

| Vehicle | Part | Expected | Extra match |
|---|---|---|---|
| Nissan 370Z | StopTech brakes | €2,600 | €3,500 |
| Mazda RX-7 FD | StopTech brakes | €2,600 | €3,500 |
| Mitsubishi Lancer Evo IX | StopTech brakes | €3,500 | €2,600 |
| Toyota Celica | K-series turbo kit | Turbo | Nitro |
| Infiniti G37 | K-series turbo kit | Nitro | Turbo |

**Candidate change.** Use the same three fields used for product identity in the fixture. The model produced zero mismatches with this condition. This does not establish that every source category is itself accurate. For example, verify whether the Infiniti entry should be in Nitro.

~~~sql
JOIN proizvod ON automobil.proizvod = proizvod.naziv
 AND automobil.cena = proizvod.cena
 AND automobil.kategorija_proizvoda = proizvod.kategorija_proizvoda
~~~

**Retest.** Verify the five cars against a disposable local database. Check both the number of results and exact price or category. Rebuild the association table only in an isolated test environment. A stable product identifier would be preferable if the source later provides one.

## Coverage and next checks

| ID | Test action | Expected | Evidence |
|---|---|---|---|
| W01–04 | Resolve two model requests out of order, then simulate failure and clear the brand on both pages | Latest selection wins, failures can be retried and no empty request is sent | JavaScript with network doubles |
| W05 | Change brand after picking a model | Hidden model is empty | JavaScript with DOM doubles |
| W06 | Add a K&N filter | Ampersand survives form encoding and badge changes | Mock response |
| W07 | Decrement and remove an item | Correct filename, delta and action | Captured client request |
| W08 | Review price predicate | Zero remains a real inclusive limit | PHP source assertion |
| W09 | Count normalized products and check prices | 95 distinct tuples, 10 categories and positive prices | SQLite model |
| DB01 | Compare every association to its original row | Zero mismatches | Failed in source model |
| M01 | Change Nissan 370Z to Toyota | Previous model clears, GT86 becomes selectable | Browser test pending |
| M02 | Compare blank and zero price limits | Blank shows products, zero shows none | Browser test pending |
| M03 | Double the first item, open a second session, delete in the first | Correct total, isolated sessions and empty cart after removal | Browser test pending |
| M04 | Select Nissan 370Z and inspect StopTech | One matching card at €2,600 | Browser test pending |

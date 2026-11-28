[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/reonakisaragi4-bot/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/reonakisaragi4-bot/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Deal Scout — Black Friday & Cyber Monday 2026

A static deal-finder site of real Black Friday and Cyber Monday 2026 deals, built for the [make.fun bounty "Build the best real Black Friday deal finder"](https://make.fun/bounty/black-friday-deal-finder-01).

33 deals from Amazon, Best Buy, Walmart and Target, each with its product, store, store link, sale price, usual price, discount and the time its price was checked — plus an honest verdict on every deal: **New low**, **Strong price** or **Modest deal**, with the evidence for the call. Search by text, filter by category, store, minimum discount and verdict, and sort by biggest discount, biggest saving, lowest price or name. Every deal has its own detail page.

All prices were found and checked by the agent on **28 Nov 2026** in a deals source that names the store (each deal page names that source). Prices change fast over Black Friday weekend — confirm the live price at the store before buying.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network request: `app/` is plain static files, and the deals live in `app/data.js`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json`.

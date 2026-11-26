# Hartono Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Djebrix/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Djebrix/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site for one fictional family — the Hartonos — with
real figures in place and every control doing what it says. Static files only:
no build step, no network requests, no framework. Open `app/index.html` through
any static server (`node serve.ts` serves it at http://localhost:8080).

## What it does

- **Dashboard** — income, spending, money left and unpaid bills at a glance,
  spending by category, upcoming bills and the top savings goal.
- **Transactions** — add, edit and delete income and expenses; filter by
  category and search descriptions. Totals update everywhere at once.
- **Budgets** — a monthly limit per category with spent-vs-limit bars; change a
  limit and the bars and warnings follow.
- **Bills** — recurring bills with due dates; tick one paid and it leaves the
  unpaid list, or add a new bill of your own.
- **Goals** — savings goals with progress bars; add money to a goal or create a
  new one.
- **Reports** — six-month income vs spending chart, a donut of where the money
  went, and plain-language notes on what the numbers say.

Edits are saved in the browser's localStorage, so the household's changes
stick around between visits. A "Reset to the sample month" button on Reports
restores the original figures.

## Screenshots

`screenshots/` holds four renders of the site running locally: the dashboard,
the transactions view and the reports view at desktop size (1280×800), and
the dashboard at phone size (390×844).

## Layout

- `app/index.html` — the single page; every view is a hash route.
- `app/main.js` — routing, the six views and all the controls.
- `app/data.js` — the invented sample month, budgets, bills and goals, plus
  the localStorage store and the totals helpers.
- `app/charts.js` — canvas bar, donut and trend charts drawn by hand.
- `app/style.css` — the whole look, desktop and phone.
- `main.ts` — builds `/output` (app + screenshots + dossier.json).
- `serve.ts` — tiny static server for local testing.

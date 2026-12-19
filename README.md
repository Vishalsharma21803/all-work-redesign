# All work: what do I do first?

A redesign of a studio's work tracker, 50 jobs across 5 clients, so late and blocked work stands out.

![The redesigned screen on a laptop and a phone](docs/after.png)

## The 3 questions

1. **What is late, and who has it?** 10 jobs. The red card gives the count, how many we can move ourselves, and the people holding them.
2. **What is due today?** 5 jobs. The second card.
3. **What is stuck, and who is it waiting on?** 12 jobs: 8 wait on the client, 4 are blocked. The third card.

Click a card to see only those jobs. The list below runs in the order to work: late, today, stuck, next 3 days.

## What changed, and why

| | What | Why |
|---|---|---|
| **Removed** | The ID-ordered table | ID order says nothing about urgency. |
| | Sidebar links that went nowhere | Client links stay. They now filter the list and, on a laptop, show late counts. On a phone, pick a client in Filters. |
| | Initials | Full names need no decoding. |
| **Grouped** | Jobs into Late, Due today, Stuck, Next 3 days, Later and Done | Six headings are quicker to scan than 50 rows. Each job appears once. |
| | Client review and blocked into "Stuck" | We cannot move either without someone else. |
| **Moved** | Late work to the top, oldest first | Only 1 of the 10 late jobs is marked urgent, so sorting by priority would bury the rest. |
| | The due date to the start of the row | "4 days late" is read before the title. |
| **Behind a click** | Later and Done | Not needed at 10 am. |
| | Type, brand, exact date, and normal or low priority | Useful once you pick a job. Open a row to see every field. |

IDs stay visible because 11 titles repeat. Red, amber, blue and green only ever mean late, today, waiting on client and done, always with words beside them. No fields were added to the data. It does not say why a job is blocked, so the page does not guess.

## States

Use the "Demo data" switch, or open `?data=empty` or `?data=5x`. The 5x set repeats the 50 real jobs with new IDs. Sections over 10 jobs are cut short behind "Show all", while the cards still count everything. Loading, failed loading and "no match" are covered too.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev
npm test               # grouping and filter rules
npm run test:browser   # laptop and phone, both themes, accessibility (needs Chrome)
```

Built with React, Vite and Tailwind. The rules are in `src/lib/work.ts`, the filters in `src/lib/filters.ts`. The visual base is [fluid-dashboards](https://github.com/mohiwalla/fluid-dashboards), used with permission, with a light theme added.

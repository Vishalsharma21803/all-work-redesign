# Design notes

## Who opens this screen

Someone at the studio, at 10 am, deciding what to do first.

## The 3 questions

1. What is late, and who has it?
2. What is due today?
3. What is stuck, and who is it waiting on?

## What the data says (today is Friday 2026-11-20)

| | Jobs |
|---|---|
| Open / done | 41 / 9 |
| Late | 10 |
| Due today, still open | 5 |
| Stuck | 12 (4 blocked, 8 with the client) |
| Stuck and also late | 4 |

- Only 1 of the 10 late jobs is marked urgent. Sorting by priority would bury late work.
- 4 of the 10 late jobs cannot be moved by us today. Late work needs its status shown too.
- 11 titles repeat, so a title alone does not identify a job. The ID stays visible.
- 7 open jobs are due on the weekend, so upcoming dates need a day name.

## Each job appears once

The first rule that fits decides the section.

| Section | Rule | Jobs |
|---|---|---|
| Late | open, due before today | 10 |
| Due today | open, due today | 5 |
| Stuck | blocked or client review, not due yet | 7 |
| Next 3 days | due within 3 days | 10 |
| Later | all other open work | 9 |
| Done | done | 9 |

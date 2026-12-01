# Codegeist 2026 submission pack: DueDesk

Deadline: **22 Dec 2026, 12:00 PT** (23 Dec 05:00 KST). Submit by 18 Dec to leave room.
Category: **Specialized Industries**. Bonus: Best Rovo/Assignable Agent, Best Atlassian MCP app.

## Devpost fields

**Project name:** DueDesk

**Tagline (≤ 60 chars):** Every client's statutory filing deadline, as Jira work

**Elevator pitch**
Accounting firms juggle hundreds of statutory deadlines for clients in different countries, each counted from a
different anchor. DueDesk turns a client's country and year end into dated Jira tasks with the legal source and the
late-filing penalty, reminds assignees as the date approaches, and lets a Rovo agent answer "what is due?" and draft
client reminder emails. Five countries at launch: Japan, the UK, the US, France and South Korea.

**Inspiration**
We build free tax and labour calculators used by practitioners in Korea and abroad. The question we hear most from
small firms is not "how much tax" but "when is it due, for which client, and who is on it". Their answer is a
spreadsheet. Jira already handles who and status; it was missing the when.

**What it does**
(see README table: project page, task creation, daily trigger, Rovo agent, MCP tools)

**How we built it**
A pure rules engine with one function per country, unit-tested against dates checked by hand from the official sources.
A service layer with injected storage and Jira clients, so the page, the agent, the MCP tools and the trigger share one
code path and one test suite. UI Kit for the project page, Forge KVS for client records, `rovo:agent` + `rovo:mcp`
exposing the same five actions.

**Challenges**
Deadline rules look simple and are not: "9 months" vs "9 months and 1 day", month-end stickiness (a 28 February year end
gives 30 November in the UK), weekend shifts in Japan, the US and Korea but not the UK, and avoiding duplicate tasks when
a trigger retries. The agent must never compute dates itself, so the prompt forces every date through an action.

**Accomplishments**
Zero duplicates by construction, a sample firm loads in one click, and the agent drafts a client reminder that cites
real sources.

**What we learned**
Rovo actions are a clean boundary: the model writes the email, the code owns the facts.

**What's next**
VAT/GST and payroll returns, public holiday calendars per country, Germany, Singapore and Australia, JSM portal so
clients upload documents against each filing, and a Marketplace listing.

**Built with:** forge, ui-kit, rovo, mcp, jira, javascript, node.js

## Demo video (≤ 5 min, YouTube public), about 2 min

The video is built from real screenshots of the production app on the demo site (1 Dec 2026) with English narration
and matching captions. Sources live in `docs/video/`: `shots/`, `scenes.json` (narration = captions), `audio/` and
`build.py` (`python3 build.py out.mp4`, needs Pillow and ffmpeg).

| # | Screen | Narration and caption |
|---|---|---|
| 1 | title card | Accounting firms track hundreds of statutory filing deadlines, for clients in different countries. Each country counts the date differently. Missing one can cost a client fifteen hundred pounds in the UK, or twenty percent of the tax in Korea. |
| 2 | 01-empty.jpg | DueDesk puts those deadlines inside Jira. It is a Forge app with a project page, a Rovo agent, and MCP tools. |
| 3 | 02-sample.jpg | One click loads a sample firm: six clients in Japan, the UK, the US, France and South Korea. The board shows what is overdue, due this month and later, each with its legal source. |
| 4 | 03-addclient.jpg | Adding a client takes three fields: name, country and financial year end. Here, a US C corporation with a September year end. |
| 5 | 04-saved.jpg | The rules engine computes every filing date from that. Nobody types a due date by hand. |
| 6 | 05-created.jpg | Create Jira tasks turns every open deadline into a task. Eleven tasks, in a few seconds. |
| 7 | 07-board.jpg | They land on the normal Jira board, with due dates and labels for client and country, ready to assign. |
| 8 | 08-issue.jpg | Each task carries the due date, the official source, and the late filing penalty. |
| 9 | 06-nodup.jpg | Clicking again creates nothing. DueDesk never makes the same filing twice. |
| 10 | 09-ask.jpg | Now the Rovo agent. We ask: what is due for my clients in the next thirty days? |
| 11 | 10-answer.jpg | It answers from the same data, with links to the Jira issues. The agent never calculates a date itself. Every date comes from an action. |
| 12 | 11-email.jpg | Ask for a reminder email to a client, and it drafts one with the real deadlines and penalties. |
| 13 | 12-confirm.jpg | The agent can also add a client. Rovo asks for confirmation before any change. |
| 14 | 13-created.jpg | Then it creates that client's tasks in the project. |
| 15 | 14-how.jpg | A daily trigger comments on open tasks seven days before, on the day, and when overdue, so the assignee gets a normal Jira notification. The same five actions are exposed as MCP tools. |
| 16 | closing card | DueDesk. Every client's statutory filing deadline, as Jira work. |

Not shown live: the daily trigger's comment (it runs once a day; the first comment on the overdue Kintsugi task appears
after the next run). The How it works tab stands in for it.

## Checklist before pressing Submit

- [x] App deployed to production environment and installed on the demo site (1 Dec, one-atlas-azak.atlassian.net)
- [x] Installation link pasted in Devpost (generated 1 Dec: Developer console → DueDesk → Distribution → Installation link, copy button)
- [x] Demo site has sample firm loaded and tasks created (trigger comment appears after the next daily run)
- [x] Video uploaded (public), link pasted: https://www.youtube.com/watch?v=v7hVBgYzXnw
- [x] Category: Specialized Industries; bonus prize: Rovo agents (Devpost allows one)
- [x] Submitted on Devpost 1 Dec 2026: https://devpost.com/software/duedesk (editable until 22 Dec, 12:00 PT)
- [x] Screenshots: board, task detail, agent answer, reminder email (`docs/video/shots/`)

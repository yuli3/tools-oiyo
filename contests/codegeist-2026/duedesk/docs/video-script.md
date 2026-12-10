# DueDesk demo video: script (about 3 min 15 s)

Codegeist 2026 · Specialized Industries · bonus: Rovo agent, MCP app.
Recorded on the demo site `one-atlas-azak.atlassian.net`, production install. English narration, burned-in captions.
Each scene lists what is on screen and the narration. Narration lines are also the captions (`video-captions.srt`).

---

## 1. The problem (0:00 to 0:22)

**Screen:** title card "DueDesk: every client's statutory filing deadline, as Jira work", then the six sample clients
with their countries and year ends.

**Narration:**
> A small accounting firm looks after companies in Japan, the UK, the US, France and Korea.
> Every country counts its filing deadlines differently, and most firms still track them in a spreadsheet.
> One missed date can cost a client up to fifteen hundred pounds in the UK, or twenty percent of the tax in Korea.

## 2. Clients and the deadline board (0:22 to 1:00)

**Screen:** Jira project → Apps → DueDesk project page. Click *Load a sample firm (6 clients, 5 countries)*.
The board fills: counters for Overdue / This week / This month, rows with lozenges, source and Jira task columns.
Then *Add a client*: Hudson Labs Inc, United States, C corporation, year end 30 September → *Save client*.

**Narration:**
> DueDesk lives inside Jira. On the project page, I load a sample firm: six clients in five countries.
> For each client you enter only the country and the financial year end.
> DueDesk works out every statutory filing, shows how urgent it is, and cites the legal source.
> Adding a new client takes a few seconds. Here is a US C corporation with a September year end.

## 3. Jira tasks, never duplicated (1:00 to 1:40)

**Screen:** click *Create Jira tasks in DUE*. Success message. Open the project list view: tasks with due dates and
labels. Open one task: description with the source, the late-filing consequence and the public-holiday note.
Back on the page, click *Create Jira tasks* again: "Every deadline in this window already has a task."

**Narration:**
> One click turns the board into Jira work: one task per filing, with the due date, labels,
> the legal source and the late-filing penalty in the description.
> Each task has a stable key, so running it again creates nothing new. No duplicates, even when a trigger retries.

## 4. The Rovo agent (1:40 to 2:40)

**Screen:** open Rovo chat, pick the DueDesk agent.
1. "What filings are due for my clients in the next 30 days?" → table answer.
2. "Draft a reminder email to Thames Robotics" → email draft citing dates and sources.
3. "Add Kimchi Labs, Korea, year end 31 October", then "Create its tasks" → confirmation with issue keys.

**Narration:**
> The DueDesk Rovo agent answers the question every partner asks on a Monday: what is due this month?
> Every date comes from the rules engine through an action. The model never calculates a deadline itself.
> It can draft a polite reminder to a client, listing each filing, its due date and what the firm needs.
> And it can add a client and create its Jira tasks in plain language.

## 5. Reminders (2:40 to 2:58)

**Screen:** a task with the DueDesk comment "7 days left" (daily scheduled trigger), and the bell notification.

**Narration:**
> A daily trigger comments on open tasks seven days before the deadline, on the day, and when overdue,
> so the assignee gets a normal Jira notification. Done tasks are left alone.

## 6. MCP and close (2:58 to 3:15)

**Screen:** Rovo Studio showing the DueDesk MCP tools. End card with the tagline and "Runs on Atlassian".

**Narration:**
> The same five actions are exposed as MCP tools, so teams can plug DueDesk into their own agents.
> DueDesk: every client's statutory filing deadline, as Jira work.

---

### Recording notes

* 1920×1080, browser zoom 110 %, Jira in English, light theme. Hide the bookmarks bar.
* Disclaimer visible somewhere in scene 3: "Public holidays are not applied. General information, not tax advice."
* If the trigger comment is not there yet on recording day, add it by running the daily check once
  (`forge webtrigger` is not used; wait for the scheduled run, or film scene 5 the next day).

# Open Company Memory

We build with several AI agents: Claude, Codex and Gemini. They read the same long documents again and again, and an agent can easily pick up a decision that was changed later. This project deals with both. It keeps rules, decisions and progress in one [Meko](https://mekodata.ai) datapack, and gives each agent only the lines that hold today and fit its task.

What it does that a shared folder does not:

- **Nothing outdated.** A decision that was replaced never reaches an agent, even when the search finds it.
- **Agents cannot overrule each other.** A decision that disagrees with the current one is saved as a question. The current one holds until the owner settles it.
- **You can see what a change breaks.** When a decision changes, it lists the earlier tasks that were done from the old one.

## Try it

**In the browser:** [tools.oiyo.net/open-company-memory](https://tools.oiyo.net/open-company-memory/) replays answers recorded from a run on Meko (`demo/capture.mjs` records them). To run it yourself, read on.

Node 20 or later. There is nothing to install.

```sh
node src/cli.js demo --local     # a made-up bakery: ask, disagree, settle, find affected work
node src/cli.js report --local   # the same company as one page
node --test
```

With Meko, sign up at cloud.mekodata.ai, create a datapack and an API key, then:

```sh
cp .env.example .env             # fill in the key and the datapack id
node src/cli.js check            # tests the connection and lists the tools it needs
node src/cli.js demo
```

To use it from an agent, add it as an MCP server. For Claude Code:

```sh
claude mcp add company-memory -- node /path/to/open-company-memory/src/cli.js serve
```

Cursor and Codex take the same command in their own MCP settings. Start it from the folder that holds `.env`.

## How it works

```mermaid
flowchart LR
  A[Claude] --> S
  B[Codex] --> S
  C[Gemini] --> S
  S[Open Company Memory<br>MCP server] --> M[(Meko datapack)]
  O[Owner] -->|settle| S
  M --- M1[Memories: one line per record]
  M --- M2[Conversation: who read what, when]
  M --- M3[Collective memory: what the owner settled]
```

| Step | Meko tools | Why |
| --- | --- | --- |
| Save a rule, a decision or progress | `memory_add`, `memory_get_all` | Each record is one line of text with its topic, author, date and what it replaces. Records are only added, never edited, so the history stays |
| Give an agent its brief | `memory_search`, `memory_get_all` | Meko finds the topics. The tool then reads each topic in full and drops what was replaced |
| Keep the reading log | `conversation_create`, `conversation_add_message`, `track_token_usage` | Every brief is logged with the ids of the records it contained and its size |
| Settle a disagreement | `memory_promote`, `memory_get_all` with `promoted` | Promotion is one way and needs an owner or maintainer, which is what an owner's decision is. A promoted memory leaves the list that `memory_search` reads, so the tool reads both lists |
| Keep the sample apart | `datapack_create` | `demo`, `eval` and `report` run in a datapack of their own |
| Find affected work | `conversation_get` | The reading log says which tasks were given the old record |

Agents get four tools: `get_brief`, `record`, `list_open_questions` and `find_affected_work`. Settling is only in the command line, so an agent that uses this server cannot approve its own proposal.

## Measured on the sample

The sample company has 28 records over six weeks. We asked 16 questions. For four of them the answer had changed along the way.

<!-- RESULTS -->
Measured on Meko on 2026-12-27, in a new datapack:

| What the agent reads | Tokens for one question | Right answer in it | Outdated answer in it |
| --- | ---: | ---: | ---: |
| **A brief from this tool** | **134** | **16 of 16** | **0 of 4** |
| Plain `memory_search`, top 5 | 177 | 16 of 16 | 4 of 4 |
| One line for every record, old and new | 588 | 16 of 16 | 4 of 4 |
| The full documents | 1,871 | 16 of 16 | 4 of 4 |

Meko's search finds the right memory every time. It also returns the one that was replaced, because both are about the same thing, and the agent has to guess which one holds. The brief removes that guess.

Run `node src/cli.js eval` with your key to repeat it. Each run makes a new datapack named `ocm-sample-…`. Delete old ones in the Meko portal.
<!-- /RESULTS -->

How to read this: tokens are estimated at 4 characters each. We wrote the questions and the sample ourselves, so the questions share words with the records. The documents are short. In a real company they are longer, and the gap grows with them, because the size of a brief is capped (500 tokens by default).

## Limits

- An agent can still ignore a brief. This tool controls what agents are told, not what they do.
- Two different topics can contradict each other. It only compares records with the same topic.
- We picked the number of search hits per brief (6) on this same sample.
- It reads all records to check a topic. That is fine for hundreds of records. Thousands would need a filter on the server.
- Anyone who holds the API key can write to Meko directly and get around the owner step.

## Files

`src/record.js` the record format and what counts as current · `src/memory.js` save, brief, settle, affected work · `src/meko.js` Meko client · `src/local.js` stand-in for tests · `src/mcp-server.js` the server agents use · `sample/company.js` the made-up bakery and the questions

This project was built with AI coding agents. MIT license.

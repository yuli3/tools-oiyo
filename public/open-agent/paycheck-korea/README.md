# Paycheck Check Korea

An open agentic website. People who work in Korea check their monthly pay, severance or a job offer against labor law, and get a Korean and English note for a free counselor.

- Page: https://tools.oiyo.net/open-agent/paycheck-korea/
- Network URL for other agent sites: https://tools.oiyo.net/open-agent/paycheck-korea/paycheck_korea

## What is in it

| File | Use |
| --- | --- |
| `paycheck_korea.hocon` | Source of the agent network. The build writes `paycheck_korea.network.json` from it. |
| `agent-manifest.json` | Public description: networks, model router, actions |
| `js/pay.js` | All pay rules as plain functions, with law links |
| `js/page.js`, `site-actions.js` | The page, and the same methods offered to the agents |
| `bridge/bridge-actions.js` | Two reads any other agent site may call: `check_job_offer` and `get_pay_rules` |
| `runtime/` | Browser runtime from cognizant-ai-labs/agentic-web, unchanged (Apache 2.0) |

The agents never do arithmetic. `pay_guide` talks with the visitor and calls the functions. `note_writer` only prepares the note. The model runs on the visitor's own key, and their messages and the form's numbers go to the provider they pick.

## Run and check

From a clone of https://github.com/cognizant-ai-labs/agentic-web:

```shell
node skills/agentify-website/scripts/build_network.mjs <this folder>/paycheck_korea.hocon --manifest <this folder>/agent-manifest.json --check
node skills/agentify-website/scripts/serve_site.mjs <this folder> --port 8090
node conformance/check_site.mjs http://localhost:8090/ --local-site
```

To remove a key you tried, select **Delete setup** in the AI model settings, then close the tab.

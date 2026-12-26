// The page's operations, offered to the assistant as website_* tools. Each one wraps a
// method that the page's own form uses.
import { App } from "./js/page.js";
import { FIELDS } from "./js/pay.js";
import { checkOfferAction } from "./js/offer-action.js";

const none = { type: "object", properties: {}, additionalProperties: false };
const schemaFor = (f) => f.type === "boolean" ? { type: "boolean", description: f.label }
  : f.type === "date" ? { type: "string", description: `${f.label}, as YYYY-MM-DD` }
  : { type: "number", minimum: f.min, maximum: f.max, description: `${f.label} (${f.unit})` };

export function registerActions(actions) {
  actions.register({
    name: "get_pay_rules", effect: "read", inputSchema: none, execute: () => App.page.getRules(),
    description: "Read today's date, the minimum wage by year, the law articles with links, and free help lines with phone numbers. Call it before answering a question about a rule, a deadline, a law or where to get help. Give the article title and link with each rule.",
  });
  actions.register({
    name: "get_my_case", effect: "read", inputSchema: none, execute: () => App.page.getCase(),
    description: "Read the work details in the form and their result: pay due each month line by line, the shortfall and the severance estimate. isExample true means the form still shows the sample job, not the visitor's: do not present it as theirs. Call it again in each turn that needs it.",
  });
  actions.register({
    name: "set_work_details", effect: "write",
    description: "Fill in the form with details the visitor gave, and return the new result. Send only fields the visitor stated; never guess one. The visitor's first case needs all seven details, so first ask for the missing ones in one message; later changes need only what changed. Hours exclude breaks. If they still work there, lastDate is today from website_get_pay_rules. Returns ok false with a reason when a value is refused.",
    inputSchema: { type: "object", additionalProperties: false, properties: Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, schemaFor(f)])) },
    execute: (args) => App.page.fillFromChat(args),
  });
  actions.register(checkOfferAction());
  actions.register({
    name: "prepare_claim_note", effect: "write", inputSchema: none, execute: () => App.page.prepareNote(),
    description: "Show a note in Korean and English on the page, made from the form, to take to a counselor. Call it only when the visitor asks for it and the form holds their own details. It holds no name and sends nothing. Returns both texts and what to bring, or ok false with a reason.",
  });
}

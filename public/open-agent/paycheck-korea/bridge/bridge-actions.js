// What other agent sites may call. Both are public facts and arithmetic, with nothing about
// a visitor, so every site may use them. The form and the note stay on this page.
import { RULES } from "../js/pay.js";
import { checkOfferAction } from "../js/offer-action.js";
const shared = { availability: "bridge", callerOrigins: ["*"] };
export function registerActions(actions) {
  actions.register(checkOfferAction(shared));
  actions.register({
    name: "get_pay_rules", effect: "read", ...shared,
    description: "Read the minimum wage by year in Korea, the law articles with links and free help lines. Call it before answering a question about a rule, a law or help.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => RULES,
  });
}

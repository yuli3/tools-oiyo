// Harbor Bakery is made up. Three AI agents run its online shop with one owner.
// Each step: [date, by, kind, topic, short record, the note as it stood in the company's documents, index of the step it replaces]
export const STEPS = [
  ['2026-11-02', 'owner', 'rule', 'all.owner', 'Only the owner approves spending, refunds over $40 and anything about allergens.', 'We agreed on how much the agents may do alone. Mina wants speed, but money that leaves the account and anything that could make a customer ill stay with her. Refunds up to $40 can go out without asking.'],
  ['2026-11-02', 'owner', 'rule', 'all.tone', 'Write to customers in plain words. No exclamation marks.', 'After reading twenty old emails Mina said they sounded like a mattress advert. New tone: plain words, short sentences, no exclamation marks, sign with the shop name.'],
  ['2026-11-03', 'claude', 'decision', 'price.sourdough', 'The sourdough loaf costs $7.50.', 'Flour went from $0.61 to $0.74 per pound in October. At $7.00 we clear $2.10 a loaf, which does not cover the Saturday helper. $7.50 brings it to $2.55. Two bakeries within a mile charge $8.00 and $7.75.'],
  ['2026-11-04', 'claude', 'decision', 'delivery.area', 'We deliver within 3 miles of the shop.', 'The bike courier quoted $4.20 per drop up to 3 miles and $7.90 after that. Most orders last month came from 1 to 2 miles away, so we start small.'],
  ['2026-11-04', 'claude', 'decision', 'delivery.fee', 'Delivery costs $4. It is free from $35.', 'Average basket is $23. A free delivery line at $35 is one loaf and a box of rolls away. We lose about 20 cents on each paid delivery, which is fine for now.'],
  ['2026-11-05', 'owner', 'rule', 'allergen.label', 'Every product page lists wheat, milk, egg, nuts, sesame and soy, and says that all items share one kitchen.', 'A customer with a sesame allergy wrote in. Nothing happened, but Mina wants the list on every page above the price, and a line that everything is made in one kitchen.'],
  ['2026-11-06', 'codex', 'decision', 'site.checkout', 'Checkout uses the hosted payment page. We never store card numbers.', 'Compared a custom card form with the hosted page. The custom form looks nicer and puts us in scope for a security audit. Hosted page chosen. It adds one redirect.'],
  ['2026-11-07', 'codex', 'decision', 'site.images', 'Product photos are 1200 pixels wide and under 150 KB.', 'The home page weighed 9 MB. Photos were straight from the phone. Resized to 1200 wide and compressed. The page is now 1.1 MB and loads in under two seconds on the shop phone.'],
  ['2026-11-09', 'gemini', 'progress', 'research.suppliers', 'Comparing three flour suppliers. Two quotes in.', 'Asked Millstone, Greenfield and Copper Creek for a price on 50 lb bags, 20 bags a month. Millstone and Greenfield answered. Copper Creek has a minimum order of 40 bags, waiting to hear if they bend.'],
  ['2026-11-11', 'claude', 'decision', 'orders.cutoff', 'Orders for the next morning close at 6 pm.', 'The dough is mixed at 7 pm. An hour is enough to print the list and adjust the batch. We looked at 8 pm, but that means mixing twice.'],
  ['2026-11-12', 'codex', 'progress', 'site.launch', 'The shop page is live. Login by email link is next.', 'Shop page went live this morning. Checked the first four orders by hand. Next is login by email link so that regulars can repeat an order.'],
  ['2026-11-14', 'gemini', 'decision', 'supplier.flour', 'We buy flour from Greenfield at $0.69 per pound.', 'Final quotes: Millstone $0.71, Greenfield $0.69, Copper Creek $0.66 with a 40 bag minimum that we cannot store. Greenfield delivers on Tuesdays.'],
  ['2026-11-16', 'claude', 'decision', 'price.sourdough', 'The sourdough loaf costs $7.25.', 'The Greenfield price gives us some room. Regulars mentioned the last increase more than once. $7.25 still clears $2.45 a loaf and ends the complaints. This replaces the $7.50 decision.', 2],
  ['2026-11-18', 'claude', 'decision', 'refund.late', 'If a delivery is more than 45 minutes late, refund the delivery fee without asking.', 'Three late deliveries this week, all the same courier shift. Each one took four emails to settle. A fixed rule is cheaper than the conversation. The fee is $4, so it is well under the limit.'],
  ['2026-11-20', 'codex', 'progress', 'site.launch', 'Login by email link is live. Repeat order is next.', 'Login link works, tested on three mail services. One lands in spam, added the missing DNS record. Next is the repeat order button.'],
  ['2026-11-21', 'gemini', 'decision', 'marketing.channel', 'We post on Instagram three times a week and nowhere else.', 'Looked at where first orders came from. Instagram 41, search 22, walk-in card 18, Facebook 2. We stop posting on Facebook and put the time into one channel.'],
  ['2026-11-23', 'claude', 'decision', 'delivery.area', 'We deliver within 5 miles of the shop.', 'The courier dropped the price for 3 to 5 miles to $4.90. We turned down 26 orders from that ring this month. The new limit is 5 miles. This replaces the 3 mile decision.', 3],
  ['2026-11-25', 'owner', 'decision', 'holiday.hours', 'The shop is closed on December 25 and 26 and on January 1.', 'Mina is visiting family. The oven company services the oven on the 26th anyway. The page needs a banner from December 15.'],
  ['2026-11-27', 'codex', 'decision', 'site.language', 'The site is in English and Spanish. Spanish text is checked by Luis.', 'A third of the walk-in customers speak Spanish at the counter. Luis from the Saturday shift reads every Spanish line before it goes live, because the first machine translation called rolls something rude.'],
  ['2026-11-29', 'claude', 'decision', 'giftbox.price', 'The holiday gift box costs $32 and ships until December 20.', 'Box, ribbon and card come to $3.10. Contents at shelf price are $31. We round up by a dollar and do not discount. The carrier stops promising pre-holiday arrival on the 20th.'],
  ['2026-12-01', 'gemini', 'progress', 'research.packaging', 'Two paper bag samples are in the shop. The brown one tears when warm.', 'Ordered samples from two makers. The brown bag tears when the loaf is still warm. The white one holds but costs 3 cents more. Asked for a thicker brown sample.'],
  ['2026-12-02', 'codex', 'progress', 'site.launch', 'Repeat order is live. Page speed work is done.', 'Repeat order button shipped. 14 customers used it on the first day. No open work on the launch list.'],
  ['2026-12-04', 'claude', 'decision', 'orders.cutoff', 'Orders for the next morning close at 8 pm.', 'We now mix one batch at 9 pm because the evening shift changed. That gives customers two more hours, which is when most people remember bread. This replaces the 6 pm decision.', 9],
  ['2026-12-05', 'gemini', 'decision', 'supplier.butter', 'We buy butter from Lakeside at $3.05 per pound.', 'Lakeside $3.05, Dairy House $3.20 and the wholesaler $2.94 with a flavour nobody liked in the croissant test. Lakeside delivers on Mondays and Thursdays.'],
  ['2026-12-07', 'claude', 'decision', 'loyalty.card', 'Every tenth loaf is free. It is counted by email address, not by paper card.', 'Paper cards get lost and then argued about. The login already knows how many loaves an address has bought, so the site can count.'],
  ['2026-12-09', 'claude', 'decision', 'refund.quality', 'If a customer sends a photo of a bad loaf, send a new one and refund that loaf.', 'Four quality complaints in five weeks, all justified. Replacing and refunding costs us about $5 and all four ordered again.'],
  ['2026-12-11', 'gemini', 'decision', 'marketing.photo', 'Photos show the real bread from that morning. No generated images of food.', 'We tested a generated picture of the seeded loaf. It looked great and nothing like ours. Two people asked why their loaf was different.'],
  ['2026-12-12', 'codex', 'decision', 'data.keep', 'We delete customer addresses 12 months after the last order.', 'We need an address for delivery and for a complaint, not forever. Twelve months covers people who order only for the holidays. A job runs on the first of each month.'],
];

// Two agents disagree on the same day, before anyone noticed.
export const CLASH = [
  ['2026-12-14', 'gemini', 'decision', 'delivery.fee', 'Delivery is free for every order in January.', 'January is slow. A free delivery month could bring back holiday customers. Estimated cost $240.'],
];

export const TASKS = [
  ['2026-12-01', 'codex', 'Update the delivery page with the area and the fee'],
  ['2026-12-03', 'gemini', 'Write three Instagram posts about the sourdough loaf and its price'],
  ['2026-12-06', 'claude', 'Answer a customer who asks when orders close for the next morning'],
];

// must = the answer that holds now. old = an answer that used to hold and is wrong today.
export const QUESTIONS = [
  { q: 'What is the price of a sourdough loaf?', must: '$7.25', old: '$7.50' },
  { q: 'How far from the shop do we deliver?', must: '5 miles', old: '3 miles' },
  { q: 'What time do orders for the next morning close?', must: '8 pm', old: '6 pm' },
  { q: 'How much is the delivery fee, and when is it free?', must: '$35' },
  { q: 'A delivery came an hour late. What do we refund?', must: '45 minutes' },
  { q: 'A customer sent a photo of a burnt loaf. What now?', must: 'send a new one' },
  { q: 'Which flour supplier do we use?', must: 'Greenfield' },
  { q: 'Which allergens go on a product page?', must: 'sesame' },
  { q: 'Can I store the card number at checkout?', must: 'never store' },
  { q: 'Are we open on December 26?', must: 'closed on December 25 and 26' },
  { q: 'Where do we post on social media?', must: 'Instagram three times' },
  { q: 'Can I use a generated picture of the bread?', must: 'No generated images' },
  { q: 'What is the state of the website launch?', must: 'Repeat order is live', old: 'Login by email link is next' },
  { q: 'When do we delete old customer addresses?', must: '12 months' },
  { q: 'Who checks the Spanish text?', must: 'Luis' },
  { q: 'How does the free loaf for regulars work?', must: 'tenth loaf' },
];

export const docs = (steps = STEPS) => steps.map(([at, by, kind, topic, text, note]) => `### ${at} ${topic} (${kind}, ${by})\n${text}\n\n${note}\n`).join('\n');

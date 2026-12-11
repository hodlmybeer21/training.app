/**
 * The markdown representation of the home page.
 *
 * Served to any client that asks for markdown (Accept: text/markdown) by the
 * middleware. It is a module rather than a file read because the Edge Runtime
 * cannot touch the filesystem, and because one source of truth is better
 * than a copy that can drift.
 *
 * The same text is published at /home.md for anyone who wants to fetch it
 * directly.
 */
export const HOME_MARKDOWN = `# TrainField AI

> AI roleplay practice for sales reps. Speak to a realistic AI buyer, client or employee who pushes back on price, trade terms and timing, then get a 0-100 scored debrief on discovery, objection handling, value articulation, pacing and closing. Built for beer distribution reps first; also real estate, insurance, retail, and manager conversations. Free demo, no account required.

## Start here

- [Free demo — no signup, no card](https://training.goodbotai.tech/#demo): Pick a scenario, talk it out with your mic or keyboard, end the call, get the scored debrief.
- [Pricing](https://training.goodbotai.tech/pricing): Free $0, Solo $19/month, Small Team $79/month (5 seats), Team $199/month (15 seats). Billed through Stripe.
- [About](https://training.goodbotai.tech/about): Why it exists and what it coaches.
- [Service status](https://training.goodbotai.tech/status): What is running right now, and what changed recently.

## How a session works

1. Pick a scenario — a buyer type, a deal stage, and a difficulty.
2. Talk it out. Voice input works best in Chrome or Edge on a laptop or phone with a microphone; typing works in any browser.
3. End the call. The AI scores the conversation and writes the debrief.

The debrief contains an overall score from 0 to 100, a score per skill, what worked, what to fix, coaching tips, and the recommended next drill to run.

For beer distribution the five skills are Discovery, Objection Handling, Value Articulation, Confidence and Pacing, and Closing Technique. For manager and HR conversations they are Listening, Empathy, Clarity, Policy-Safe Language, and Next Steps.

## Practice by industry

Each vertical has its own scenarios, its own scoring criteria, and its own compliance guardrails.

### Beer distribution

- [Grocery chain buyer](https://training.goodbotai.tech/beer-distribution): A 30-store regional chain. Controls shelf space, promo slots and private label. Wants velocity data and margin.
- [C-store account manager](https://training.goodbotai.tech/beer-distribution): 40 locations, four cooler doors, weekly orders, tracks sell-through obsessively.
- [Bar and restaurant owner](https://training.goodbotai.tech/beer-distribution): Three open taps, a competitor knocking, asks about exclusivity and pour size.
- [District sales manager](https://training.goodbotai.tech/beer-distribution): Pushes volume, manages cost, tracks Nielsen numbers.
- [Win-back: lost account](https://training.goodbotai.tech/beer-distribution): Dropped your brand three months ago and has a competing offer on the table.

The coach is set up to steer clear of tied-house trouble such as free goods for placement or paying for an account's advertising.

### Real estate

- [Listing appointment with commission pushback](https://training.goodbotai.tech/real-estate)
- [Buyer consultation](https://training.goodbotai.tech/real-estate)
- Expired listings and FSBO calls. Stays fair-housing safe.

### Insurance

- [Renewal rate shock](https://training.goodbotai.tech/insurance): A 40% renewal increase, two competing quotes in hand, threatening to leave.
- [Business liability dispute](https://training.goodbotai.tech/insurance)
- Benefits questions. Never suggests promising coverage or a claim outcome.

### Retail

- [Hesitant shopper, price-match request, return without a receipt](https://training.goodbotai.tech/retail)
- For store teams.

### Managers and HR

- [Annual review, raise request, team conflict, exit interview](https://training.goodbotai.tech/managers)
- Scored on Listening, Empathy, Clarity, Policy-Safe Language, and Next Steps.

## Compare

- [AI sales roleplay software comparison](https://training.goodbotai.tech/compare): How TrainField AI differs from general-purpose tools like PitchMonster, Hyperbound, Second Nature, Zenarate and SalePlay — including where those tools are the better choice.

## Pricing

| Plan | Price | Seats | What it includes |
|---|---|---|---|
| Free demo | $0 | 1 | One roleplay, scored debrief, nothing saved, no account |
| Solo | $19/month | 1 | Full scenario library, saved history and transcripts, progress tracking by skill |
| Small Team | $79/month | up to 5 (you + 4 reps) | Manager view of team sessions and scores, custom buyer personas, manager-set goals |
| Team | $199/month | up to 15 (you + 14 reps) | Everything in Small Team, add reps yourself or we set up their logins |

Billed monthly through Stripe. Cancel or change plans by emailing through goodbotai.tech.

## API

Base URL: \`https://training.goodbotai.tech\`. The practice and scoring endpoints need no account.

- \`POST /api/groq\` — send the rep's reply, get the AI buyer's next response in character.
- \`POST /api/analyze\` — score a completed conversation and return the debrief.
- \`POST /api/demo-lead\` — record a demo visitor's email against the scenario and score.
- \`GET /.well-known/openapi.json\` — the full OpenAPI description.
- \`GET /.well-known/api-catalog\` — the API catalog (RFC 9727 linkset).
- \`GET /.well-known/ard.json\` — the Agentic Resource Discovery manifest.
- \`GET /.well-known/mcp/server-card.json\` — the MCP server card.
- \`GET /llms.txt\` and \`GET /llms-full.txt\` — plain-text service descriptions.

## Privacy

The free demo saves nothing. The browser converts speech to text — Chrome uses Google's speech service — and the text goes to the AI provider to generate replies and scores. Demo calls are not stored. Paid plans save transcripts and scores against the account.

All personas, businesses, accounts and people named in scenarios are fictional and are not affiliated with any real company.

## Related projects

- [GoodBotAI umbrella site](https://goodbotai.tech) — the index of everything Tyler has built.
- [BrewBot](https://goodbotai.tech/brewbot) — a weekly beer-industry intelligence brief for distributors.

This is a GoodBot AI project built by Tyler with an AI agent as a working partner.
`

// Industry landing pages. One per vertical, targeting the search terms a
// manager or rep would actually type ("beer distributor sales training",
// "real estate roleplay practice"). Each page pulls its copy from this file so
// the content, the schema.org structured data and the sitemap all stay in
// sync with one source.

export type IndustrySlug =
  | 'beer-distribution'
  | 'real-estate'
  | 'insurance'
  | 'retail'
  | 'managers';

export type Industry = {
  slug: IndustrySlug;
  /** Used in the page title and H1. */
  name: string;
  /** Short label for chips and nav. */
  short: string;
  emoji: string;
  /** The audience — "beer distributor sales reps", "real estate agents". */
  audience: string;
  /** The problem, in the audience's own words. */
  headline: string;
  /** Sub-headline under the H1. */
  subhead: string;
  /** Why this is hard for them, in one paragraph. */
  problem: string;
  /** What TrainField does about it. */
  solution: string;
  /** Search terms this page should win. */
  keywords: string[];
  /** The scenarios in this vertical, named the way a customer would say them. */
  scenarios: { name: string; detail: string }[];
  /** Scoring skills for this vertical. */
  skills: string[];
  /** Compliance guardrails, if any. */
  compliance?: string;
  /** Path on the site. */
  path: string;
};

export const INDUSTRIES: Industry[] = [
  {
    slug: 'beer-distribution',
    name: 'Beer Distribution Sales Training',
    short: 'Beer distribution',
    emoji: '🍺',
    audience: 'beer distributor sales reps',
    headline: 'Rehearse the bar call before you make it.',
    subhead:
      'AI roleplay practice built for beer and beverage distribution reps. Practice the cold-space conversation, the slotting negotiation and the win-back call as many times as you need — then get a scored debrief on what to fix.',
    problem:
      'Every placement is won or lost in a conversation you get one chance at. A grocery buyer with twelve feet of cold space has a hundred distributors pitching her. The bar owner already has three taps pouring and a competitor knocking. And you find out how the call went after you are back in the truck.',
    solution:
      'TrainField puts a realistic buyer in front of you — a grocery chain buyer who wants velocity data, a c-store account manager with four cooler doors, a bar owner who switched brands last quarter. They push back on price, trade terms and delivery windows the same way the real ones do. You talk it out, and you get a 0–100 score on the five skills that decide whether the placement happens.',
    keywords: [
      'beer distributor sales training',
      'beverage distribution roleplay',
      'beer sales training software',
      'bar placement practice',
      'slotting negotiation practice',
      'field sales training for distributors',
      'cold space negotiation practice',
      'win back a lost account beer',
    ],
    scenarios: [
      { name: 'Grocery chain buyer', detail: 'Twelve feet of cold space, a hundred pitches, and private label to fight.' },
      { name: 'C-store account manager', detail: 'Four cooler doors, a six-hour delivery window, and no patience for slow movers.' },
      { name: 'Bar & restaurant owner', detail: 'Three taps open, a competitor on tap, and a question about exclusivity.' },
      { name: 'Beer & wine shop owner', detail: 'Craft knowledge, no room for another brand, and spirits are state-run in NH.' },
      { name: 'District manager', detail: 'The person who signs the franchise — and who knows every rep in the area.' },
      { name: 'Lost account recovery', detail: 'Three months since they dropped you, and they have a competing offer on the table.' },
    ],
    skills: ['Discovery', 'Objection handling', 'Value articulation', 'Confidence & pacing', 'Closing technique'],
    compliance:
      'The beer coach is set up to steer clear of tied-house trouble — no coaching toward free goods for placement, and never advice about paying for an account\'s advertising.',
    path: '/beer-distribution',
  },
  {
    slug: 'real-estate',
    name: 'Real Estate Sales Training',
    short: 'Real estate',
    emoji: '🏡',
    audience: 'real estate agents',
    headline: 'Practice the call you were dreading.',
    subhead:
      'AI roleplay practice for real estate agents. Rehearse listing appointments, commission conversations, expired listings and buyer consultations, then get a scored debrief on your discovery and follow-up.',
    problem:
      'Commission conversations are where deals go to die, and you rarely get to run them twice. The listing appointment is a negotiation wearing a friendly shirt. The expired-listing call asks you to talk about a failure while staying upbeat enough to keep the client.',
    solution:
      'TrainField gives you a client who pushes back the way real ones do — the seller who thinks their home is worth more than the comps, the buyer who wants to know why they should pay for your services, the agent at the brokerage you are competing with for the listing. Talk it out, then get scored on discovery, objection handling and closing technique.',
    keywords: [
      'real estate sales training',
      'real estate roleplay practice',
      'listing appointment practice',
      'expired listing call practice',
      'commission conversation practice',
      'real estate agent coaching software',
      'realtor training AI practice',
    ],
    scenarios: [
      { name: 'Listing appointment', detail: 'The seller who is certain their home is worth more than the comps.' },
      { name: 'Expired listing', detail: 'The awkward call about a home that did not sell.' },
      { name: 'Buyer consultation', detail: 'The buyer with three agents and a browser tab full of listings.' },
      { name: 'Commission pushback', detail: 'The client who does not think your fee is justified.' },
      { name: 'Renewal rate shock', detail: 'For agents working in insurance-adjacent sales.' },
    ],
    skills: ['Discovery', 'Objection handling', 'Value articulation', 'Confidence & pacing', 'Closing technique'],
    compliance:
      'The real estate coach and its AI clients are set up to stay fair-housing safe — no steering language, no protected-class discussion, no promises about terms the agent cannot deliver.',
    path: '/real-estate',
  },
  {
    slug: 'insurance',
    name: 'Insurance Sales Training',
    short: 'Insurance',
    emoji: '🛡️',
    audience: 'insurance agents',
    headline: 'Rehearse the renewal before the renewal.',
    subhead:
      'AI roleplay practice for insurance agents. Work through renewal rate shock, claim disputes and benefits questions with a client who pushes back, then get a scored debrief on how you handled it.',
    problem:
      'The renewal is the hardest sales conversation in insurance, and it happens once a year whether you are ready or not. "Your rate is going up" is not a pitch. And claim conversations are customer service with your reputation on the line.',
    solution:
      'TrainField gives you a client who behaves like a real one — the policyholder who is certain their claim should be covered, the one who noticed the rate increase and wants it explained, the one who wants to know what happens if they cancel. You talk it out, and you get scored on discovery, empathy and clear explanation.',
    keywords: [
      'insurance sales training',
      'insurance roleplay practice',
      'renewal conversation practice',
      'claim dispute practice',
      'insurance agent coaching',
      'insurance sales training software',
    ],
    scenarios: [
      { name: 'Renewal rate shock', detail: 'The client who opened the renewal notice and is already upset.' },
      { name: 'Claim dispute', detail: 'The policyholder who believes the claim should be covered.' },
      { name: 'Benefits question', detail: 'The coverage question that needs a careful, accurate answer.' },
      { name: 'Hostile prospect', detail: 'The caller who is not convinced they need insurance at all.' },
    ],
    skills: ['Discovery', 'Objection handling', 'Value articulation', 'Confidence & pacing', 'Closing technique'],
    compliance:
      'The insurance coach is set up never to suggest promising coverage or a claim outcome. It coaches how you talk, not what you promise.',
    path: '/insurance',
  },
  {
    slug: 'retail',
    name: 'Retail Sales Training',
    short: 'Retail',
    emoji: '🛍️',
    audience: 'retail store teams',
    headline: 'Train the store without closing the store.',
    subhead:
      'AI roleplay practice for retail teams. Practise with hesitant shoppers, price-match requests, returns and difficult customers in a zero-stress environment, then get a scored debrief on every conversation.',
    problem:
      'Retail staff have maybe two hundred customer conversations a week, and nobody gets to practise any of them. The price-match request, the return without a receipt, the customer who wants to talk to a manager — each one is handled differently depending on who is on shift and how their day is going.',
    solution:
      'TrainField gives your team a customer who pushes back in the ways real shoppers do. They ask for a price match, they want to return something without the receipt, they are not ready to buy. Your staff practise on their own time, on a phone, between shifts — and you see who needs work on what.',
    keywords: [
      'retail staff training',
      'retail roleplay practice',
      'retail customer service training',
      'price match request practice',
      'difficult customer practice',
      'frontline sales training software',
      'store team training AI',
    ],
    scenarios: [
      { name: 'Hesitant shopper', detail: 'Browsing, not buying, and not ready to be sold to.' },
      { name: 'Price-match request', detail: 'The customer who found it cheaper somewhere else.' },
      { name: 'Return without receipt', detail: 'The policy question that catches new hires out.' },
      { name: 'Browser', detail: 'Someone who has been looking for twenty minutes and found nothing.' },
    ],
    skills: ['Discovery', 'Objection handling', 'Value articulation', 'Confidence & pacing', 'Closing technique'],
    path: '/retail',
  },
  {
    slug: 'managers',
    name: 'Manager and HR Training',
    short: 'Managers & HR',
    emoji: '📋',
    audience: 'managers and people leaders',
    headline: 'Practise the conversation you are avoiding.',
    subhead:
      'AI roleplay practice for managers and HR. Rehearse performance reviews, raise requests, team conflict and exit interviews, and get scored on listening, empathy and policy-safe language.',
    problem:
      'Nobody is trained for the conversations they dread most. The performance review where the feedback is going to land badly. The exit interview. The meeting where you have to tell someone their raise is not what they asked for. These conversations happen once or twice a year and they define you as a manager.',
    solution:
      'TrainField gives you an employee who reacts like a real one — defensive, emotional, quiet, or asking for something you cannot give. You practise in full sentences with a voice, not a checklist. When you are done, you get scored on listening, empathy, clarity, policy-safe language and next steps.',
    keywords: [
      'manager training software',
      'performance review practice',
      'employee roleplay training',
      'HR conversation practice',
      'exit interview practice',
      'difficult employee conversation practice',
      'leadership skills practice AI',
      'new manager training tool',
    ],
    scenarios: [
      { name: 'Annual review', detail: 'The employee who thinks they are getting a raise and is not.' },
      { name: 'Raise request', detail: 'The conversation where money is the thing being asked for.' },
      { name: 'Exit interview', detail: 'Someone you liked is leaving, and you want the truth.' },
      { name: 'Team conflict', detail: 'Two people who need to work together and refuse to.' },
    ],
    skills: ['Listening', 'Empathy', 'Clarity', 'Policy-safe language', 'Next steps'],
    compliance:
      'The manager coach scores policy-safe language. It will not walk you into a statement that creates legal exposure — it coaches how you talk, and it tells you when to bring in HR.',
    path: '/managers',
  },
];

export const INDUSTRY_BY_SLUG: Record<string, Industry> = Object.fromEntries(
  INDUSTRIES.map((i) => [i.slug, i]),
);

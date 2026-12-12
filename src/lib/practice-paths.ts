import type { IndustrySlug } from './industries';

export const paths = {
  'beer-distribution': { category: 'beer-distribution', label: 'Beer distribution', first: 'nh-bar-owner', title: 'Earn a tap', goal: 'Find out which tap is losing sales before asking for a trial.', next: 'Try the same pitch with a grocery buyer and compare your discovery scores.' },
  'real-estate': { category: 'real-estate', label: 'Real estate', first: 're-listing-commission', title: 'Defend your commission', goal: 'Ask what the seller expects for the fee before explaining your approach.', next: 'Rehearse an expired listing and compare how well you uncovered the seller’s priorities.' },
  insurance: { category: 'insurance', label: 'Insurance', first: 'ins-policy-renewal', title: 'Handle a rate increase', goal: 'Acknowledge the increase and agree on a review without promising savings.', next: 'Try a claim dispute and check whether you set a clear next step without guaranteeing an outcome.' },
  retail: { category: 'retail', label: 'Retail', first: 'retail-hesitant-customer', title: 'Help a hesitant shopper', goal: 'Find out what went wrong with the last purchase before recommending anything.', next: 'Try a price match next. Compare how well you uncovered what mattered beyond price.' },
  managers: { category: 'hr-management', label: 'Managers & HR', first: 'hr-raise-conversation', title: 'Respond to a raise request', goal: 'Hear the employee out and agree on a follow-up date without promising a raise.', next: 'Rehearse a team conflict next and check your listening and follow-through.' },
} as const satisfies Record<IndustrySlug, {category:string; label:string; first:string; title:string; goal:string; next:string}>;
export const slugs = Object.keys(paths) as IndustrySlug[];
export function validSlug(value: string | null) {
  return slugs.find(s => s === value);
}
export function pricingUrl(slug?: IndustrySlug) { return slug ? `/pricing?industry=${slug}` : '/pricing'; }
export function demoUrl(slug?: IndustrySlug) { return slug ? `/?industry=${slug}#demo` : '/#demo'; }

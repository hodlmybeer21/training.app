import { LogoMark } from './Logo';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-brand">
        <div className="site-footer-logo"><LogoMark size={22} /> TrainField AI</div>
        <p>Voice roleplay practice for sales and team conversations: beer distribution, real estate, insurance, retail and managers. Personas are fictional and not affiliated with any real company.</p>
      </div>
      <nav className="site-footer-links" aria-label="Footer">
        <a href="/#demo">Free demo</a>
        <a href="/pricing">Pricing</a>
        <a href="/compare">Compare tools</a>
        <a href="/tools">Free calculators</a>
        <a href="/about">About</a>
        <a href="/status">Status</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/login">Sign in</a>
      </nav>
      {/* The industry pages are the organic-search surface, so every page on the
          site links down to them. */}
      <nav className="site-footer-links" aria-label="Practice by industry">
        <a href="/beer-distribution">Beer distribution training</a>
        <a href="/real-estate">Real estate sales training</a>
        <a href="/insurance">Insurance sales training</a>
        <a href="/retail">Retail staff training</a>
        <a href="/managers">Manager &amp; HR training</a>
      </nav>
      <div className="site-footer-copy">© {new Date().getFullYear()} TrainField AI · A GoodBot AI project</div>
    </footer>
  );
}

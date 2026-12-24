'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useRef, useCallback, useEffect, useLayoutEffect } from 'react';
import { PERSONAS, Persona } from '@/lib/personas';
import { NH_PERSONAS } from '@/lib/personas-nh';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import HomeStructuredData from '@/components/HomeStructuredData';
import LeadCapture from '@/components/LeadCapture';
import ShareScoreCard from '@/components/ShareScoreCard';
import { SAMPLE_INCENTIVES, getSampleIncentive, normalizeIncentiveGoal, INCENTIVE_OUTCOME_LABEL, INCENTIVE_TYPE_LABEL } from '@/lib/incentives';
import { paths, slugs, validSlug, pricingUrl } from '@/lib/practice-paths';
import { RE_PERSONAS, INS_PERSONAS, RETAIL_PERSONAS, HR_PERSONAS } from '@/lib/personas/index';
import { PUBLIC_DEMO_EXTRA_IDS } from '@/lib/demo-personas';
import { incentivesAllowed, profileFor, skillLabels } from '@/lib/industry';
// Same list the server allows for the free demo (ai-guard.ts).
const DEMO_EXTRA = [...RE_PERSONAS, ...INS_PERSONAS, ...RETAIL_PERSONAS, ...HR_PERSONAS].filter(p => PUBLIC_DEMO_EXTRA_IDS.includes(p.id));
const ALL_PERSONAS = [...PERSONAS, ...NH_PERSONAS, ...DEMO_EXTRA];

type Message = { role: 'system' | 'user' | 'assistant'; content: string };
type Status = 'idle' | 'listening' | 'thinking' | 'speaking';
type SR = {
  continuous: boolean; interimResults: boolean; lang: string;
  start(): void; abort(): void;
  onerror: () => void; onend: () => void;
  onresult: (event: {resultIndex: number; results: ArrayLike<{isFinal: boolean; 0: {transcript: string}}>}) => void;
};


function speak(text: string, persona: Persona, onEnd: () => void) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.pitch = persona.voicePitch;
  utter.rate = persona.voiceRate;
  const voices = synth.getVoices();
  const preferred = voices.find(v => (v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google') && v.name.includes('en-US')) && v.lang.startsWith('en'));
  if (preferred) utter.voice = preferred;
  utter.onend = onEnd;
  utter.onerror = onEnd;
  synth.speak(utter);
}

const CATEGORIES = [
  { id: 'all', label: 'All' },
  ...slugs.map(id => ({ id, label: paths[id].label })),
  { id: 'sales', label: 'General sales' },
];
function optionsFor(filter: string) {
  const slug = validSlug(filter);
  const category = slug ? paths[slug].category : 'b2b';
  return ALL_PERSONAS.filter(p => filter === 'all' || profileFor(p.id) === category);
}

const TICKER_ITEMS = [
  'Bar & Restaurant Owner', 'Grocery Chain Buyer', 'Win-Back Campaign',
  'Listing Appointment', 'Buyer Consultation', 'Renewal Rate Shock',
  'Hostile Prospect', 'Annual Review', 'Exit Interview',
];

// Honest one-liners for the industries TrainField has scenarios for. No customer
// counts or results: describe what is in the product, nothing more.
const INDUSTRIES = [
  { emoji: '🍺', name: 'Beer distribution', cta: 'beer distribution', slug: 'beer-distribution', tag: 'Where we started', desc: 'Grocery, c-store, bar and restaurant buyers, win-backs and ride-alongs. The coach is set up to steer clear of tied-house trouble like free goods or paying for an account\'s ads.' },
  { emoji: '🏡', name: 'Real estate', cta: 'real estate', slug: 'real-estate', tag: 'Agents', desc: 'Listing appointments with commission pushback, expired and FSBO calls, buyer consultations and tough client moments. The coach and the AI clients are set up to stay fair-housing safe.' },
  { emoji: '🛡️', name: 'Insurance', cta: 'insurance', slug: 'insurance', tag: 'Agents & service', desc: 'Renewal rate shock, claim disputes and benefits questions. The coach is set up never to suggest promising coverage or a claim outcome.' },
  { emoji: '🛍️', name: 'Retail', cta: 'retail', slug: 'retail', tag: 'Store teams', desc: 'Hesitant shoppers, price-match requests, returns and browsers who are not ready to buy.' },
  { emoji: '📋', name: 'Managers & HR', cta: 'manager', slug: 'managers', tag: 'People leaders', desc: 'Reviews, raise requests, team conflict and exit interviews, scored on listening, empathy, clarity, policy-safe language and next steps.' },
];

type Analysis = {
  overallScore: number;
  discovery: number;
  objectionHandling: number;
  valueArticulation: number;
  confidencePacing: number;
  closingTechnique: number;
  strengths?: string[];
  opportunities?: string[];
  coachingTips?: string[];
  recommendedDrill?: string;
  incentiveGoal?: unknown;
};


// Event-handler clock; kept outside the component so the React compiler lint does not treat it as render-time.
function nowMs() { return Date.now(); }

const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

function firstPersona(filter: string) {
  const slug = validSlug(filter);
  const options = optionsFor(filter);
  const selected = slug && options.find(p => p.id === paths[slug].first);
  return selected || options[0];
}

export default function Home() {
  const industry = validSlug(useSearchParams().get('industry')) ?? 'all';
  return <PracticeHome key={industry} initialFilter={industry} />;
}

function PracticeHome({ initialFilter }: { initialFilter: string }) {
  const [selectedPersona, setSelectedPersona] = useState<Persona>(() => firstPersona(initialFilter));
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [started, setStarted] = useState(false);
  const [groqError, setGroqError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(initialFilter);
  const [typed, setTyped] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  // Optional sample incentive the demo rep pitches toward (fictional programs).
  const [incentiveId, setIncentiveId] = useState('');
  // Sample incentives are beer distributor programs; other industries never see them.
  const demoIndustry = profileFor(selectedPersona.id);
  const showIncentives = incentivesAllowed(demoIndustry);
  const incentive = showIncentives ? getSampleIncentive(incentiveId) : null;
  const SKILLS = skillLabels(demoIndustry);

  const conversationRef = useRef<Message[]>([]);
  const speakingRef = useRef<symbol | null>(null);
  const recognitionRef = useRef<SR | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const convRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<AbortController | null>(null);

  // Invalidate queued callbacks before abort/cancel can fire synchronous events.
  const cancelSpeech = useCallback(() => {
    const recognition = recognitionRef.current;
    const speaking = speakingRef.current;
    recognitionRef.current = null;
    speakingRef.current = null;
    recognition?.abort();
    if (speaking) window.speechSynthesis?.cancel();
  }, []);

  const cancelSession = useCallback(() => {
    const session = sessionRef.current;
    sessionRef.current = null;
    session?.abort();
    cancelSpeech();
  }, [cancelSpeech]);

  useLayoutEffect(() => {
    sessionRef.current = new AbortController();
    return cancelSession;
  }, [cancelSession]);

  const resetSession = useCallback(() => {
    if (!sessionRef.current) return;
    cancelSession();
    sessionRef.current = new AbortController();
    conversationRef.current = [];
    setStatus('idle'); setInterimTranscript(''); setTyped('');
    setMessages([]); setGroqError('');
    setAnalyzing(false); setAnalysis(null); setAnalyzeError('');
    return sessionRef.current.signal;
  }, [cancelSession]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVoiceSupported('SpeechRecognition' in window || 'webkitSpeechRecognition' in window));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages]);

  const userTurns = messages.filter(m => m.role === 'user').length;
  // The public API accepts up to 24 messages per demo call (opening line + 11 exchanges).
  const DEMO_MAX_TURNS = 11;
  const atTurnLimit = userTurns >= DEMO_MAX_TURNS;

  const speakLine = useCallback((text: string, signal: AbortSignal) => {
    if (!window.speechSynthesis) { setStatus('idle'); return; }
    // A cancelled utterance can report an error after its replacement starts.
    const token = Symbol();
    speakingRef.current = token;
    setStatus('speaking');
    speak(text, selectedPersona, () => {
      if (signal.aborted || speakingRef.current !== token) return;
      speakingRef.current = null;
      setStatus('idle');
    });
  }, [selectedPersona]);

  const sendToGroq = async (userText: string) => {
    const signal = sessionRef.current?.signal;
    if (!signal) return;
    if (conversationRef.current.filter(m => m.role === 'user').length >= DEMO_MAX_TURNS) return;
    setStatus('thinking');
    setGroqError('');
    const conversationMessages = [...conversationRef.current, { role: 'user' as const, content: userText }];
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    try {
      // Public demo: the server sets the persona prompt from personaId, so only the turns are sent.
      const response = await fetch('/api/groq', { signal, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ personaId: selectedPersona.id, ...(incentive ? { incentiveId: incentive.id } : {}), messages: conversationMessages.filter(m => m.role !== 'system') }) });
      if (signal.aborted) return;
      if (!response.ok) { const err = await response.json().catch(() => null); throw new Error(err?.error || 'Something went wrong'); }
      const data = await response.json();
      if (signal.aborted) return;
      const reply = data.choices?.[0]?.message?.content || "Sorry, I didn't catch that.";
      conversationRef.current = [...conversationMessages, { role: 'assistant', content: reply }];
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      speakLine(reply, signal);
    } catch (e: unknown) {
      if (signal.aborted) return;
      // Keep the user's line in the history so they can retry or end the call.
      conversationRef.current = conversationMessages;
      setGroqError(e instanceof Error ? e.message : 'Something went wrong'); setStatus('idle');
    }
  };

  const startConversation = useCallback(() => {
    const signal = resetSession();
    if (!signal) return;
    setStarted(true);
    setStartedAt(nowMs());
    conversationRef.current = [{ role: 'assistant', content: selectedPersona.openingLine }];
    speakLine(selectedPersona.openingLine, signal);
    setMessages([{ role: 'assistant', content: selectedPersona.openingLine }]);
    setTimeout(() => {
      if (!signal.aborted) convRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, [resetSession, selectedPersona, speakLine]);

  const startListening = () => {
    const signal = sessionRef.current?.signal;
    if (!signal || !voiceSupported || atTurnLimit) return;
    speakingRef.current = null;
    window.speechSynthesis?.cancel();
    const SRClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition: SR = new SRClass();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;
    let finalTranscript = '';
    recognition.onresult = (event) => {
      if (signal.aborted || recognitionRef.current !== recognition) return;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += t;
        else interim += t;
      }
      setInterimTranscript(interim);
    };
    recognition.onerror = () => {
      if (signal.aborted || recognitionRef.current !== recognition) return;
      setStatus('idle'); setInterimTranscript('');
    };
    recognition.onend = () => {
      if (signal.aborted || recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setStatus('idle'); setInterimTranscript('');
      if (finalTranscript.trim()) sendToGroq(finalTranscript.trim());
    };
    setStatus('listening'); setInterimTranscript(''); recognition.start();
  };

  const stopSpeaking = () => {
    cancelSpeech();
    setInterimTranscript(''); setStatus('idle');
  };

  const handleMicClick = () => {
    if (status === 'speaking' || status === 'listening') stopSpeaking();
    else startListening();
  };

  const sendTyped = (e: React.FormEvent) => {
    e.preventDefault();
    const text = typed.trim();
    if (!text || status === 'thinking' || atTurnLimit) return;
    speakingRef.current = null;
    window.speechSynthesis?.cancel();
    setTyped('');
    sendToGroq(text);
  };

  const endAndScore = async () => {
    const signal = sessionRef.current?.signal;
    if (!signal) return;
    stopSpeaking();
    setAnalyzing(true); setAnalyzeError('');
    try {
      const res = await fetch('/api/analyze', {
        signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaId: selectedPersona.id,
          ...(incentive ? { incentiveId: incentive.id } : {}),
          transcript: conversationRef.current.filter(m => m.role !== 'system'),
          durationSeconds: Math.round((nowMs() - startedAt) / 1000),
        }),
      });
      if (signal.aborted) return;
      const data = await res.json().catch(() => null);
      if (signal.aborted) return;
      if (!res.ok || !data?.analysis) throw new Error(data?.error || 'Could not score this call. Try again.');
      setAnalysis(data.analysis);
    } catch (e: unknown) {
      if (signal.aborted) return;
      setAnalyzeError(e instanceof Error ? e.message : 'Could not score this call. Try again.');
    }
    setAnalyzing(false);
    setTimeout(() => {
      if (!signal.aborted) convRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const resetConversation = () => {
    const signal = resetSession();
    if (!signal) return;
    setStarted(false);
    requestAnimationFrame(() => {
      if (!signal.aborted) document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const statusColor: Record<Status, string> = { idle: 'rgba(245,237,216,0.3)', listening: '#ef4444', thinking: '#D4860A', speaking: '#9DC44B' };

  const chooseField = useCallback((filter: string) => {
    setCategoryFilter(filter);
    setSelectedPersona(firstPersona(filter));
    setIncentiveId('');
  }, []);
  const filteredPersonas = optionsFor(categoryFilter);
  const field = slugs.find(s => paths[s].category === demoIndustry);
  const track = field && paths[field];

  return (
    <div>
      <HomeStructuredData />
      <SiteHeader />

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg-lines" />
        <div className="hero-left">
          <div className="eyebrow">
            <div className="eyebrow-dot" />
            Voice practice for sales, service and management
          </div>
          <h1 className="font-display" style={{ fontSize: 'clamp(72px, 8vw, 108px)', lineHeight: 0.92, letterSpacing: '0.01em', color: 'var(--cream)', marginBottom: 12 }}>
            Practice<span style={{ color: 'var(--amber)', display: 'block' }}>the hard<br />part.</span>
          </h1>
          <p className="tagline" style={{ fontSize: 17, fontWeight: 300, lineHeight: 1.6, color: 'rgba(245,237,216,0.7)', maxWidth: 440, margin: '22px 0 40px' }}>
            Rehearse the tough conversation out loud with an AI buyer, client or employee who pushes back, then get a scored debrief on what to fix before the real one.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <a href="#demo" className="btn-primary">Try the free demo</a>
            <a href="/pricing" className="btn-ghost">See plans</a>
          </div>
          <div className="hero-stats">
            {[[String(ALL_PERSONAS.length), 'Demo scenarios'], ['5', 'Skills scored'], ['$0', 'Demo, no signup']].map(([v, l]) => (
              <div key={l}>
                <div className="stat-num">{v}</div>
                <div className="stat-label">{l}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Phone mockup */}
        <div className="hero-right">
          <div className="phone-wrap">
            <div className="phone-glow" />
            <div className="phone">
              <div className="phone-top">
                <div className="phone-logo">TrainField</div>
                <div className="live-badge"><div className="live-dot" />Live</div>
              </div>
              <div className="phone-body">
                <div className="scenario-tag">Example scenario: Bar owner</div>
                <div className="chat-msg">
                  <div className="name-tag">AI Customer</div>
                  <div className="chat-bubble ai">My taps are full. Why should your beer get a line?</div>
                </div>
                <div className="chat-msg clearfix">
                  <div className="name-tag user-name">You</div>
                  <div className="chat-bubble user">Fair question. What&apos;s not pouring the way you want right now?</div>
                </div>
                <div className="chat-msg">
                  <div className="name-tag">AI Customer</div>
                  <div className="chat-bubble ai" style={{ background: 'var(--dark3)', display: 'flex', alignItems: 'center' }}>
                    <div className="typing"><span /><span /><span /></div>
                  </div>
                </div>
                <div className="mic-area">
                  <div className="mic-btn">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <rect x="4.5" y="1" width="5" height="7.5" rx="2.5" fill="#1A1208" />
                      <path d="M2 7.5a5 5 0 0010 0" stroke="#1A1208" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                      <line x1="7" y1="12.5" x2="7" y2="13" stroke="#1A1208" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="mic-wave">
                    {[6,14,20,10,22,8,16,12,20,6].map((h, i) => <span key={i} style={{ height: h, animationDelay: `${i * 0.05}s` }} />)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="ticker">
        <div className="ticker-inner">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="ticker-item">{item} <span className="ticker-sep">◆</span></span>
          ))}
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="section">
        <div className="section-label">How it works</div>
        <h2 className="section-title">Three steps to <em>better</em><br />conversations</h2>
        <div className="steps-grid">
          {[
            { num: '01', icon: '📋', title: 'Pick a scenario', desc: 'Beer buyers and bar owners, real estate and insurance clients, retail customers, or a tough conversation with someone on your team.' },
            { num: '02', icon: '🎤', title: 'Talk it out', desc: 'Speak into your mic (or type). The AI character answers in role with real pushback on price, trust and timing.' },
            { num: '03', icon: '⚡', title: 'Get scored', desc: 'End the call for a 0–100 score on five skills (discovery, objections, value, pacing and closing for sales; listening, empathy, clarity, policy-safe language and next steps for managers), plus tips and a next drill.' },
          ].map(({ num, icon, title, desc }) => (
            <div key={num} className="step">
              <div className="step-num">{num}</div>
              <div className="step-icon">{icon}</div>
              <div className="step-title">{title}</div>
              <div className="step-desc">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHO IT'S FOR ── */}
      <section id="who" className="section" aria-labelledby="who-title">
        <div className="section-label">Who it&apos;s for</div>
        <h2 id="who-title" className="section-title">Five industries.<br /><em>One way to practice.</em></h2>
        <div className="personas-grid">
          {INDUSTRIES.map(({ emoji, name, tag, desc, slug, cta }) => (
            <a key={name} href={`/${slug}`} className="persona-card persona-card-link">
              <div className="persona-emoji" aria-hidden="true">{emoji}</div>
              <div className="persona-name">{name}</div>
              <div className="persona-desc">{desc}</div>
              <div className="persona-tag">{tag}</div>
              <span className="persona-cta">See the {cta} scenarios →</span>
            </a>
          ))}
        </div>
        <p style={{ fontSize: 14, fontWeight: 300, color: 'rgba(245,237,216,0.55)', marginTop: 24, maxWidth: 640, lineHeight: 1.6 }}>
          Try every field for free. A plan adds the full library, adjustable difficulty and saved practice history.
        </p>
      </section>

      {/* ── PERSONAS ── */}
      <section className="personas-section">
        <div className="section-label">Who you&apos;ll practice with</div>
        <h2 className="section-title">Real situations.<br /><em>Real pushback.</em></h2>
        <div className="personas-grid">
          {[
            { emoji: '🛒', name: 'Grocery Chain Buyer', desc: "Twelve feet of cold space and a hundred distributors pitching. Controls slotting and promo calendars.", tag: 'Beer · Off-Premise' },
            { emoji: '🎯', name: 'Win-Back: Lost Account', desc: 'Dropped your brand three months ago and has a competing offer on the table.', tag: 'Beer · Win-Back' },
            { emoji: '🪧', name: 'Listing Appointment', desc: 'Likes your marketing plan, but another agent will list it for less. Why should they pay you more?', tag: 'Real estate' },
            { emoji: '📈', name: 'Renewal Rate Shock', desc: 'Clean record, big renewal increase, two competing quotes in hand. Calling to cancel.', tag: 'Insurance' },
          ].map(({ emoji, name, desc, tag }) => (
            <div key={name} className="persona-card">
              <div className="persona-emoji">{emoji}</div>
              <div className="persona-name">{name}</div>
              <div className="persona-desc">{desc}</div>
              <div className="persona-tag">{tag}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY VOICE ── */}
      <section className="why-section">
        <div className="why-left">
          <div className="section-label">Why it works</div>
          <h2 className="section-title">Practice it <em>out loud</em><br />before the real call</h2>
          <p style={{ fontSize: 16, fontWeight: 300, lineHeight: 1.75, color: 'rgba(245,237,216,0.55)', maxWidth: 440, marginBottom: 36 }}>
            Sales calls, client meetings and hard team conversations happen out loud. TrainField trains the part that matters: what you say, how you handle the pushback, and whether you land a clear next step.
          </p>
          <ul className="why-features">
            {[
              { icon: '🎤', strong: 'Voice-first practice', text: 'Talk out loud, like you would in the real conversation. Typing works too.' },
              { icon: '🤖', strong: 'AI that pushes back', text: 'Not a script. Characters object, stall and ask what you will do for them.' },
              { icon: '🔒', strong: 'Clear about your data', text: 'The demo saves nothing. Your browser turns speech into text (Chrome uses Google for this), and the text goes to our AI provider to reply and score. See Privacy.' },
            ].map(({ icon, strong, text }) => (
              <li key={strong}>
                <div className="feature-icon">{icon}</div>
                <div>
                  <span className="feature-strong">{strong}</span>
                  {text}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="why-right">
          <div className="feedback-card">
            <div className="feedback-header">
              <div className="fb-title">Example debrief (illustration)</div>
              <div className="fb-score">84 / 100</div>
            </div>
            <div className="feedback-body">
              {[
                { label: 'Objection Handling', pct: 91 },
                { label: 'Value Articulation', pct: 78 },
                { label: 'Confidence & Pacing', pct: 85 },
                { label: 'Closing Technique', pct: 72 },
              ].map(({ label, pct }) => (
                <div key={label} className="meter-row">
                  <div className="meter-label"><span>{label}</span><span>{pct}%</span></div>
                  <div className="meter-track"><div className="meter-fill" style={{ width: `${pct}%` }} /></div>
                </div>
              ))}
              <div className="fb-quote">
                Example of the feedback format: what you did well, what to fix, and a tip for next time. Your real debrief is written from your own call.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DEMO ── */}
      <div id="demo" style={{ scrollMarginTop: 80 }}>
      <section className="app-section" hidden={started}>
        <span id="start" />
        <div className="section-label">Free demo · no account</div>
        <h2 className="section-title" style={{ fontSize: 'clamp(40px, 4vw, 64px)', marginBottom: 16 }}>
          Pick a scenario.<br />Talk. Get your score.
        </h2>
        <p style={{ fontSize: 15, fontWeight: 300, color: 'rgba(245,237,216,0.55)', marginBottom: 40, maxWidth: 560, lineHeight: 1.6 }}>
          Choose a scenario, talk it through with your mic or keyboard, then end the call for a scored debrief. Demo calls aren&apos;t saved.
        </p>

        {/* Category filter */}
        <div className="cat-filter">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              aria-pressed={categoryFilter === cat.id}
              onClick={() => chooseField(cat.id)}
              className={`cat-btn ${categoryFilter === cat.id ? 'active' : ''}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {track && selectedPersona.id === track.first && (
          <aside style={{borderLeft:'3px solid var(--amber)',padding:'4px 16px',marginBottom:24,lineHeight:1.6,color:'var(--cream)'}}>
            <strong>{track.title}</strong><br />{track.goal}
          </aside>
        )}
        {/* Persona grid */}
        <div className="persona-grid">
          {filteredPersonas.map(p => (
            <button
              key={p.id}
              data-persona={p.id}
              aria-pressed={selectedPersona.id === p.id}
              onClick={() => { setIncentiveId(''); setSelectedPersona(p); }}
              className={`persona-card ${selectedPersona.id === p.id ? 'selected' : ''}`}
              style={selectedPersona.id === p.id ? { borderColor: 'var(--amber)', background: 'var(--dark2)', textAlign: 'left' } : { textAlign: 'left' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>{p.emoji}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--cream)' }}>{p.name}</span>
              </div>
              <p style={{ fontSize: 13, color: 'rgba(245,237,216,0.75)', lineHeight: 1.5 }}>{p.description}</p>
            </button>
          ))}
        </div>

        {/* Optional sample incentive (beer scenarios only) */}
        {showIncentives && <div className="demo-incentives" style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--amber)' }}>Pitch toward an incentive (optional)</span>
            <span className="sample-badge" style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 7px', borderRadius: 999, background: '#FDF3DC', color: '#92400e', border: '1px dashed rgba(212,134,10,0.6)' }}>Sample programs</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setIncentiveId('')} aria-pressed={!incentive} className={`cat-btn ${!incentive ? 'active' : ''}`}>None</button>
            {SAMPLE_INCENTIVES.map(i => (
              <button
                key={i.id}
                type="button"
                aria-pressed={incentiveId === i.id}
                className={`cat-btn ${incentiveId === i.id ? 'active' : ''}`}
                onClick={() => {
                  setIncentiveId(i.id);
                  const p = ALL_PERSONAS.find(x => x.id === i.personaId);
                  if (p) { setSelectedPersona(p); setCategoryFilter('all'); }
                }}
              >
                {i.emoji} {i.name}
              </button>
            ))}
          </div>
          {incentive && (
            <p style={{ fontSize: 13, color: 'rgba(245,237,216,0.7)', marginTop: 12, lineHeight: 1.6, maxWidth: 680 }}>
              <strong style={{ color: 'var(--cream)' }}>{INCENTIVE_TYPE_LABEL[incentive.type]} · {incentive.period}.</strong> Your ask: {incentive.ask}. Target {incentive.target.toLowerCase()}; payout {incentive.payout.toLowerCase()}. <em style={{ color: 'rgba(245,237,216,0.45)' }}>Fictional sample program.</em>
            </p>
          )}
        </div>}

        <button
          onClick={startConversation}
          aria-label={`Start free practice: ${selectedPersona.name}`}
          className="btn-primary demo-start"
          style={{ display: 'block', marginTop: 32, fontSize: 15, padding: '16px 40px' }}
        >
          Start free practice →
        </button>
      </section>

      {/* ── LIVE CONVERSATION / DEBRIEF ── */}
      {started && (
        <div ref={convRef} className="conv-wrap" style={{ padding: '0 70px 100px', background: 'var(--dark2)', maxWidth: 'none', scrollMarginTop: 80 }}>
          {!analysis ? (
            <div className="conv-card" style={{ maxWidth: 520, margin: '0 auto' }}>
              <div className="conv-header">
                <div className="conv-title">{selectedPersona.emoji} {selectedPersona.name}</div>
                <button onClick={resetConversation} className="reset-btn" style={{ margin: 0 }}>← New scenario</button>
              </div>
              {incentive && (
                <div style={{ padding: '10px 16px', fontSize: 12, color: 'rgba(245,237,216,0.75)', borderBottom: '1px solid rgba(212,134,10,0.15)', background: 'rgba(212,134,10,0.08)' }}>
                  🎯 <strong style={{ color: 'var(--amber)' }}>Goal (sample program):</strong> {incentive.ask}
                </div>
              )}
              <div className="conv-body">
                {messages.map((m, i) => (
                  <div key={i} className={`conv-msg ${m.role === 'user' ? 'clearfix' : ''}`}>
                    <div className="conv-meta" style={m.role === 'user' ? { textAlign: 'right' } : {}}>{m.role === 'user' ? 'You' : selectedPersona.name}</div>
                    <div className={`conv-bubble ${m.role === 'user' ? 'conv-user' : 'conv-ai'}`}>{m.content}</div>
                  </div>
                ))}
                {interimTranscript && (
                  <div className="conv-msg clearfix" style={{ textAlign: 'right' }}>
                    <div className="conv-meta">You</div>
                    <div className="conv-bubble interim">{interimTranscript}|</div>
                  </div>
                )}
                {status === 'thinking' && (
                  <div className="conv-thinking"><span /><span /><span />Thinking...</div>
                )}
                {groqError && <div className="conv-error">⚠ {groqError}</div>}
                {atTurnLimit && status !== 'thinking' && <div className="conv-error" style={{ color: 'var(--amber-light)' }}>That&apos;s the end of the demo call. End it below to get your score.</div>}
                <div ref={messagesEndRef} />
              </div>
              <div className="conv-footer">
                {voiceSupported ? (
                  <>
                    <div className="conv-status">
                      <div className="conv-dot" style={{ background: statusColor[status] }} />
                      {status === 'idle' ? 'Tap the mic to speak' : status === 'listening' ? 'Listening...' : status === 'thinking' ? 'Thinking...' : 'Speaking...'}
                    </div>
                    <button
                      onClick={handleMicClick}
                      aria-label={status === 'listening' || status === 'speaking' ? 'Stop' : 'Start speaking'}
                      className={`mic-large ${status === 'listening' ? 'listening' : status === 'speaking' ? 'speaking' : 'idle'}`}
                    >
                      {status === 'listening' ? '🔴' : status === 'speaking' ? '🔊' : '🎤'}
                    </button>
                    <p className="mic-hint">{status === 'idle' ? 'Press the mic, then speak out loud' : 'Press again to stop'}</p>
                  </>
                ) : (
                  <p className="mic-hint" style={{ marginTop: 0 }}>Voice input needs Chrome or Edge. You can type your replies below.</p>
                )}
                <div className="conv-actions">
                  <form className="type-row" onSubmit={sendTyped}>
                    <input
                      value={typed}
                      onChange={e => setTyped(e.target.value)}
                      placeholder={voiceSupported ? 'Or type your reply…' : 'Type your reply…'}
                      maxLength={1000}
                      aria-label="Type your reply"
                    />
                    <button type="submit" className="btn-primary" disabled={!typed.trim() || status === 'thinking' || atTurnLimit}>Send</button>
                  </form>
                  <button className="btn-end" onClick={endAndScore} disabled={userTurns === 0 || analyzing || status === 'thinking'}>
                    {analyzing ? 'Scoring your call…' : userTurns === 0 ? 'Say something to unlock your score' : 'End call & get my score'}
                  </button>
                  {analyzeError && <div className="conv-error">⚠ {analyzeError}</div>}
                </div>
              </div>
            </div>
          ) : (
            <div className="feedback-card debrief">
              <div className="feedback-header">
                <div className="fb-title">Your debrief · {selectedPersona.name}</div>
                <button onClick={resetConversation} className="reset-btn" style={{ margin: 0 }}>Try another →</button>
              </div>
              <div className="feedback-body">
                <div className="debrief-score"><b>{clamp(analysis.overallScore)}</b><span>/ 100 overall</span></div>
                <div style={{ marginTop: 18 }}>
                  {SKILLS.map(({ key, label }) => (
                    <div key={key} className="meter-row">
                      <div className="meter-label"><span>{label}</span><span>{clamp(analysis[key])}</span></div>
                      <div className="meter-track"><div className="meter-fill" style={{ width: `${clamp(analysis[key])}%` }} /></div>
                    </div>
                  ))}
                </div>
                {!!analysis.strengths?.length && (<><h4>What worked</h4><ul>{analysis.strengths.slice(0, 3).map((t, i) => <li key={i}>{t}</li>)}</ul></>)}
                {!!analysis.opportunities?.length && (<><h4>What to fix</h4><ul>{analysis.opportunities.slice(0, 3).map((t, i) => <li key={i}>{t}</li>)}</ul></>)}
                {!!analysis.coachingTips?.length && (<><h4>Coaching tips</h4><ul>{analysis.coachingTips.slice(0, 3).map((t, i) => <li key={i}>{t}</li>)}</ul></>)}
                {(() => {
                  const goal = incentive ? normalizeIncentiveGoal(analysis.incentiveGoal) : null;
                  if (!incentive || !goal) return null;
                  const good = goal.outcome === 'committed' || goal.outcome === 'trial' || goal.outcome === 'next-step';
                  return (
                    <div className="incentive-goal" style={{ marginTop: 18, padding: '14px 16px', borderRadius: 10, border: `1px solid ${good ? 'rgba(74,222,128,0.4)' : 'rgba(212,134,10,0.4)'}`, background: 'rgba(212,134,10,0.06)' }}>
                      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--amber)', marginBottom: 6 }}>Incentive goal · {incentive.name} <span style={{ color: 'rgba(245,237,216,0.4)' }}>(sample)</span></div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: good ? '#4ade80' : '#fbbf24' }}>{good ? '✅' : goal.outcome === 'declined' ? '🟡' : '❌'} {INCENTIVE_OUTCOME_LABEL[goal.outcome]} · {goal.score}/100</div>
                      {goal.evidence && <div style={{ fontSize: 12, color: 'rgba(245,237,216,0.6)', marginTop: 6, fontStyle: 'italic' }}>&ldquo;{goal.evidence}&rdquo;</div>}
                    </div>
                  );
                })()}
                {analysis.recommendedDrill && (<div className="fb-quote"><strong style={{ color: 'var(--amber)' }}>Next drill: </strong>{analysis.recommendedDrill}</div>)}
                <ShareScoreCard
                  scenarioName={selectedPersona.name}
                  overallScore={clamp(analysis.overallScore)}
                  discovery={clamp(analysis.discovery)}
                  objectionHandling={clamp(analysis.objectionHandling)}
                  valueArticulation={clamp(analysis.valueArticulation)}
                  confidencePacing={clamp(analysis.confidencePacing)}
                  closingTechnique={clamp(analysis.closingTechnique)}
                />
                <LeadCapture
                  scenarioId={selectedPersona.id}
                  overallScore={clamp(analysis.overallScore)}
                  scoreLabel={`${clamp(analysis.overallScore)}/100`}
                />
                <div className="debrief-cta">
                  <p><strong>Next round: {SKILLS.reduce((a,b) => clamp(analysis[a.key]) <= clamp(analysis[b.key]) ? a : b).label}</strong></p>
                  <p>{track ? track.next : 'Try a harder objection and compare your scores.'} Retry free now. Solo saves future calls and lets you track each skill over time. This demo won’t transfer.</p>
                  <div className="row">
                    <a href={pricingUrl(field)} className="btn-primary">Solo $19/mo · Compare plans</a>
                    <button onClick={startConversation} className="btn-ghost">Run it again</button>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'rgba(245,237,216,0.3)', marginTop: 14 }}>Scores are AI-generated coaching feedback, not a performance review.</p>
              </div>
            </div>
          )}
        </div>
      )}
      </div>

      {/* ── FINAL CTA ── */}
      <section className="cta-section">
        <h2 className="font-display" style={{ color: 'var(--dark)', fontSize: 'clamp(56px, 7vw, 96px)', marginBottom: 20 }}>
          Ready to<br />practice?
        </h2>
        <p>Run a free demo call right now, no account needed. When you want your calls saved and tracked, plans start at $19 a month.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', position: 'relative' }}>
          <a href="#demo" className="btn-dark">Start the free demo</a>
          <a href="/pricing" className="btn-dark" style={{ background: 'transparent', color: 'var(--dark)', border: '1px solid rgba(26,18,8,0.4)' }}>See plans</a>
        </div>
        <div className="free-note">Free demo · No signup · Demo calls aren&apos;t saved</div>
      </section>

      <SiteFooter />
    </div>
  );
}
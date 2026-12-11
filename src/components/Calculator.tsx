'use client';

import { useMemo, useState } from 'react';

type Props = {
  kind: 'tap' | 'pint';
};

type TapDefaults = { kegCost: number; kegGal: number; cases: number; margin: number; pour: number };
type PintDefaults = { caseCost: number; pour: number; pints: number; margin: number };

const TAP_DEFAULTS: TapDefaults = { kegCost: 50, kegGal: 15.5, cases: 30, margin: 3, pour: 16 };
const PINT_DEFAULTS: PintDefaults = { caseCost: 28, pour: 16, pints: 24, margin: 3 };

function money(n: number, dp = 2): string {
  return `$${n.toFixed(dp)}`;
}

/**
 * The calculators on /tools.
 *
 * A client component with React state, not an inline script. An inline
 * <script> inside a Server Component runs once, but React hydration replaces
 * the DOM it rendered into, so the listeners do not survive. This way the
 * inputs and the results are always in sync.
 */
/**
 * Two calculators can appear on the same page, so each owns its own state and
 * its own element ids. Sharing one component with a `kind` prop would put
 * two instances in the same DOM scope with the same ids and the same state.
 */
export default function Calculator({ kind }: Props) {
  if (kind === 'tap') return <TapCalculator />;
  return <PintCalculator />;
}

function TapCalculator() {
  const [kegCost, setKegCost] = useState(TAP_DEFAULTS.kegCost);
  const [kegGal, setKegGal] = useState(TAP_DEFAULTS.kegGal);
  const [cases, setCases] = useState(TAP_DEFAULTS.cases);
  const [margin, setMargin] = useState(TAP_DEFAULTS.margin);
  const [pour, setPour] = useState(TAP_DEFAULTS.pour);

  const tap = useMemo(() => {
    const totalOz = kegGal * 128;
    const costPerOz = totalOz > 0 ? kegCost / totalOz : 0;
    return {
      marginMonth: cases * margin,
      costPerOz,
      costPerPint: costPerOz * 12,
      pours: pour > 0 ? Math.floor(totalOz / pour) : 0,
    };
  }, [kegCost, kegGal, cases, margin, pour]);

  return (
      <div className="calc" id="tap-calc">
        <div className="calc-grid">
          <label className="calc-field">
            <span>Keg cost</span>
            <div className="calc-input-wrap">
              <span className="calc-prefix">$</span>
              <input
                type="number"
                id="tap-keg-cost"
                value={kegCost}
                min={0}
                step={1}
                onChange={(e) => setKegCost(Number(e.target.value) || 0)}
              />
            </div>
          </label>
          <label className="calc-field">
            <span>Keg size</span>
            <div className="calc-input-wrap">
              <input
                type="number"
                id="tap-keg-size"
                value={kegGal}
                min={1}
                step={0.5}
                onChange={(e) => setKegGal(Number(e.target.value) || 0)}
              />
              <span className="calc-suffix">gal</span>
            </div>
          </label>
          <label className="calc-field">
            <span>Cases per month</span>
            <div className="calc-input-wrap">
              <input
                type="number"
                id="tap-cases"
                value={cases}
                min={0}
                step={1}
                onChange={(e) => setCases(Number(e.target.value) || 0)}
              />
              <span className="calc-suffix">cases</span>
            </div>
          </label>
          <label className="calc-field">
            <span>Margin per case</span>
            <div className="calc-input-wrap">
              <span className="calc-prefix">$</span>
              <input
                type="number"
                id="tap-margin"
                value={margin}
                min={0}
                step={0.25}
                onChange={(e) => setMargin(Number(e.target.value) || 0)}
              />
            </div>
          </label>
          <label className="calc-field">
            <span>Pour size</span>
            <div className="calc-input-wrap">
              <input
                type="number"
                id="tap-pour"
                value={pour}
                min={1}
                step={0.5}
                onChange={(e) => setPour(Number(e.target.value) || 0)}
              />
              <span className="calc-suffix">oz</span>
            </div>
          </label>
        </div>

        <div className="calc-results">
          <div className="calc-result">
            <div className="calc-result-val" id="tap-margin-month">{money(tap.marginMonth, 0)}</div>
            <div className="calc-result-label">Margin per month</div>
          </div>
          <div className="calc-result">
            <div className="calc-result-val" id="tap-cost-oz">{money(tap.costPerOz)}</div>
            <div className="calc-result-label">Cost per ounce</div>
          </div>
          <div className="calc-result">
            <div className="calc-result-val" id="tap-cost-pint">{money(tap.costPerPint)}</div>
            <div className="calc-result-label">Cost per 12oz pint</div>
          </div>
          <div className="calc-result">
            <div className="calc-result-val" id="tap-pours">{String(tap.pours)}</div>
            <div className="calc-result-label">Pints from one keg</div>
          </div>
        </div>

        <div className="calc-note">
          {tap.marginMonth > 0 ? (
            <>
              At {cases} cases a month and {money(margin)} of margin, one tap is worth{' '}
              {money(tap.marginMonth, 0)} a month to the buyer. That is the number to put
              in front of them — then ask what margin makes it worth a space.
            </>
          ) : (
            'Enter your cases and margin to see what one tap is worth.'
          )}
        </div>
      </div>
  );
}

function PintCalculator() {
  const [caseCost, setCaseCost] = useState(PINT_DEFAULTS.caseCost);
  const [pour, setPour] = useState(PINT_DEFAULTS.pour);
  const [pints, setPints] = useState(PINT_DEFAULTS.pints);
  const [margin, setMargin] = useState(PINT_DEFAULTS.margin);

  const pint = useMemo(() => {
    const costPerPint = pints > 0 ? caseCost / pints : 0;
    const price = costPerPint + margin;
    return {
      costPerPint,
      price,
      marginPct: price > 0 ? (margin / price) * 100 : 0,
    };
  }, [caseCost, pints, margin]);

  return (
    <div className="calc" id="pint-calc">
      <div className="calc-grid">
        <label className="calc-field">
          <span>Cost per case</span>
          <div className="calc-input-wrap">
            <span className="calc-prefix">$</span>
            <input
              type="number"
              id="pint-case-cost"
              value={caseCost}
              min={0}
              step={1}
              onChange={(e) => setCaseCost(Number(e.target.value) || 0)}
            />
          </div>
        </label>
        <label className="calc-field">
          <span>Pour size</span>
          <div className="calc-input-wrap">
            <input
              type="number"
              id="pint-pour"
              value={pour}
              min={1}
              step={0.5}
              onChange={(e) => setPour(Number(e.target.value) || 0)}
            />
            <span className="calc-suffix">oz</span>
          </div>
        </label>
        <label className="calc-field">
          <span>Pints per case</span>
          <div className="calc-input-wrap">
            <input
              type="number"
              id="pint-pints"
              value={pints}
              min={1}
              step={1}
              onChange={(e) => setPints(Number(e.target.value) || 0)}
            />
            <span className="calc-suffix">pints</span>
          </div>
        </label>
        <label className="calc-field">
          <span>Target margin</span>
          <div className="calc-input-wrap">
            <span className="calc-prefix">$</span>
            <input
              type="number"
              id="pint-target-margin"
              value={margin}
              min={0}
              step={0.25}
              onChange={(e) => setMargin(Number(e.target.value) || 0)}
            />
          </div>
        </label>
      </div>

      <div className="calc-results">
        <div className="calc-result">
          <div className="calc-result-val" id="pint-cost">{money(pint.costPerPint)}</div>
          <div className="calc-result-label">Cost per pint</div>
        </div>
        <div className="calc-result">
          <div className="calc-result-val" id="pint-margin-each">{money(margin)}</div>
          <div className="calc-result-label">Margin per pint</div>
        </div>
        <div className="calc-result">
          <div className="calc-result-val" id="pint-price">{money(pint.price)}</div>
          <div className="calc-result-label">Price to charge</div>
        </div>
        <div className="calc-result">
          <div className="calc-result-val" id="pint-margin-pct">{Math.round(pint.marginPct)}%</div>
          <div className="calc-result-label">Margin on price</div>
        </div>
      </div>

      <div className="calc-note">
        {pints > 0 ? (
          <>
            A {money(caseCost)} case poured at {pour} ounces gives about{' '}
            {money(pint.costPerPint)} per pint. At {money(margin)} of margin, the price
            that covers it is about {money(pint.price)} — and the margin on that price is
            where the conversation actually happens.
          </>
        ) : (
          'Enter the number of pours in a case to see the per-pint math.'
        )}
      </div>
    </div>
  );
}

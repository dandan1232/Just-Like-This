import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import "./coin-toss.css";

const FLIP_MS = 800;

const labels = {
  zh: {
    sides: ["正面", "反面"],
    examples: ["比如，出门", "比如，宅家"],
    hint: "可以先给两面各写一个选项",
    toss: "抛一下",
    tossing: "硬币还在天上…",
    again: "再抛一次",
    modes: ["自由抛", "三局两胜", "五局三胜"],
    won: "胜出",
    restart: "重新开局",
    count: (n) => `${n} 次`,
  },
  en: {
    sides: ["Heads", "Tails"],
    examples: ["e.g. Go out", "e.g. Stay in"],
    hint: "Give each side an option, or just flip.",
    toss: "Flip the coin",
    tossing: "Still airborne…",
    again: "Flip again",
    modes: ["Free play", "Best of 3", "Best of 5"],
    won: "wins",
    restart: "New game",
    count: (n) => `× ${n}`,
  },
};

export function CoinFace({ moon = false }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" stroke="#392d27" strokeWidth="3.6"
      strokeLinecap="round" strokeLinejoin="round">
      <path fill="#e79a38" d="M11 75C8 120 38 152 79 152s73-32 70-77Z" />
      <path strokeWidth="2.6" d="M35 126v9m12-1v8m14-3v9m14-7v9m15-10v9m14-13v10m13-17v10m11-19v10" />
      <path fill="#ffdc68" d="M149 76c0 38-30 69-70 68C40 143 11 113 11 76 10 38 41 7 80 8c37 0 69 27 69 68Z" />
      <path stroke="#fff5ba" strokeWidth="6" d="M21 67q2-16 14-29m10-9 5-3m82 77q-3 8-11 14" />
      <circle cx="80" cy="76" r="56" strokeWidth="2.5" fill="#ffca4a" />
      <circle cx="80" cy="76" r="50" stroke="#cc802e" strokeWidth="2.4" strokeDasharray="2 8" />
      {moon ? (
        <>
          <path fill="#fff3b6" d="M85 39c-40 3-54 60-11 72q31 7 43-25C83 99 64 61 85 39Z" />
          <path strokeWidth="3" d="M57 77q4 6 9 0m0 11q6 6 11 0" />
          <path stroke="#ec9364" strokeWidth="5" d="M57 85l3 1" />
          <path fill="#fff3b6" strokeWidth="2.6" d="m102 46 3 10 10 3-10 4-4 10-3-10-10-4 10-3Z" />
        </>
      ) : (
        <>
          <path d="M80 34v8m21-2-4 7m19 8-7 4m13 17h-8m2 21-7-4m-8 19-4-7m-17 13v-8m-21 2 4-7m-19-8 7-4M38 76h8m-2-21 7 4m8-19 4 7" />
          <path fill="#fff0a1" d="M107 76c0 16-12 28-28 27-16 0-27-12-26-28 0-14 12-27 28-26 16 1 26 12 26 27Z" />
          <path strokeWidth="4.6" d="M70 72v4m20-4v4" />
          <path strokeWidth="3" d="M75 82q5 7 11 0" />
          <path stroke="#ec9364" strokeWidth="5" d="M62 82h4m28 0h4" />
        </>
      )}
    </svg>
  );
}

export default function CoinToss({ language }) {
  const t = labels[language];
  const [options, setOptions] = useState(["", ""]);
  const [counts, setCounts] = useState([0, 0]);
  const [mode, setMode] = useState(0);
  const [result, setResult] = useState(null);
  const [target, setTarget] = useState(null);
  const timer = useRef(null);
  const tossing = target !== null;
  const finished = mode > 0 && counts.some((count) => count >= mode + 1);

  function restart(nextMode = mode) {
    setMode(nextMode);
    setCounts([0, 0]);
    setResult(null);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function toss(event) {
    event.preventDefault();
    if (timer.current !== null) return;
    if (finished) return restart();
    const side = Math.random() < 0.5 ? 0 : 1;
    setTarget(side);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => {
      setResult(side);
      setTarget(null);
      setCounts((prev) => prev.map((n, i) => i === side ? n + 1 : n));
      timer.current = null;
    }, reducedMotion ? 180 : FLIP_MS);
  }

  return (
    <form onSubmit={toss} className="coin-toss">
      <div className="choice-row">
        {t.modes.map((name, index) => (
          <button key={name} type="button" aria-pressed={mode === index} disabled={tossing}
            onClick={() => { if (index !== mode) restart(index); }}>
            {name}
          </button>
        ))}
      </div>
      <div className="coin-stage" aria-hidden="true">
        <div
          className={tossing ? "coin-disc is-tossing" : "coin-disc"}
          style={{
            "--duration": `${FLIP_MS}ms`,
            "--start": result === 1 ? "180deg" : "0deg",
            "--end": target === 1 ? "900deg" : "720deg",
          }}
        >
          <CoinFace />
          <CoinFace moon />
        </div>
      </div>
      <p className="coin-outcome" role="status">
        {tossing ? t.tossing : result === null ? t.hint : (
          <strong>{[t.sides[result], options[result].trim()].filter(Boolean).join(" · ")}
            {finished && ` ${t.won}  ${counts[0]} – ${counts[1]}`}
          </strong>
        )}
      </p>
      <div className="coin-options">
        {t.sides.map((side, index) => {
          const Icon = index === 0 ? Sun : Moon;
          return (
            <label key={side}>
              <span>
                <Icon size={17} aria-hidden="true" />
                {side}
                <small>{t.count(counts[index])}</small>
              </span>
              <input
                aria-label={side}
                maxLength={24}
                placeholder={t.examples[index]}
                value={options[index]}
                readOnly={tossing}
                onChange={(event) => {
                  setOptions(options.map((value, i) => i === index ? event.target.value : value));
                  if (mode > 0) restart();
                  else setResult(null);
                }}
              />
            </label>
          );
        })}
      </div>
      <button className="btn-primary" type="submit" aria-disabled={tossing}>
        {finished ? t.restart : result === null ? t.toss : t.again}
      </button>
    </form>
  );
}

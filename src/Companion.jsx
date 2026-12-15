import { useEffect, useRef, useState } from "react";
import { Award, ChevronLeft, ChevronRight, Gift, Volume2, VolumeX } from "lucide-react";
import ToolArt from "./ToolArt";
import nap from "./nap.svg?no-inline";
import "./companion.css";

const shop = [
  { id: "cap", cost: 5, zh: "番茄小帽", en: "Tomato hat" },
  { id: "bed", cost: 10, zh: "薄荷猫窝", en: "Mint bed" },
  { id: "kite", cost: 15, zh: "小鱼挂饰", en: "Fish charm" },
];
const levels = [0, 10, 30, 60, 100];
const comboWindow = 1200;
const saveKey = "just-like-this:companion";
const empty = { total: 0, day: "", today: 0, best: 0, muted: false, mode: 0, items: {} };

function balance({ total, items }) {
  return total - shop.reduce((sum, item) => sum + (item.id in items ? item.cost : 0), 0);
}

function readCompanion() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (!saved || typeof saved.muted !== "boolean" || !Number.isInteger(saved.mode)
      || saved.mode < 0 || saved.mode >= 4 || !saved.items || typeof saved.items !== "object") return empty;
    const counters = [saved.total, saved.today, saved.best];
    if (counters.every((n) => Number.isSafeInteger(n) && n >= 0 && n <= saved.total)
      && balance(saved) >= 0 && Object.values(saved.items).every((flag) => typeof flag === "boolean")) return saved;
  } catch {
    // Browser storage may be disabled.
  }
  return empty;
}

export function useCompanion() {
  const [stats, setStats] = useState(readCompanion);
  const [localOnly, setLocalOnly] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    try {
      localStorage.setItem(saveKey, JSON.stringify(stats));
      setLocalOnly(false);
    } catch {
      setLocalOnly(true);
    }
  }, [stats]);

  useEffect(() => {
    const refresh = () => setClock(new Date());
    const next = new Date(clock);
    next.setMinutes(60, 0, 0);
    const timer = setTimeout(refresh, next - clock);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [clock]);

  function equip(item) {
    setStats((prev) => {
      if (!(item.id in prev.items) && balance(prev) < item.cost) return prev;
      // A false value means owned, but put away.
      return { ...prev, items: { ...prev.items, [item.id]: !prev.items[item.id] } };
    });
  }

  const hour = clock.getHours();
  return {
    stats, setStats, equip, localOnly,
    day: clock.toDateString(),
    period: hour < 5 || hour >= 18 ? "night" : hour < 12 ? "morning" : "afternoon",
  };
}

const messages = {
  zh: [
    "嗯？饭点到了吗？", "换一面躺，也算运动。", "陪我伸个懒腰吧。",
    "别戳了，我也没下班。", "今天已经超额努力了。", "又不知道吃什么了？",
  ],
  en: [
    "Oh! Is it dinner time?", "Rolling over counts as cardio.", "Stretch with me?",
    "I’m still on the clock too.", "That’s enough work for today.", "Stuck on dinner again?",
  ],
};

function CatDrawing({ companion, pose = "rest" }) {
  const { period, stats: { items } } = companion;
  const resting = pose === "rest";
  const coffee = resting && period === "afternoon";
  const asleep = resting && period === "night";
  const roll = pose === "roll";
  const stretch = pose === "stretch";
  return (
    <svg className={`cat-drawing cat-${pose}`} aria-hidden="true" viewBox="0 0 540 272"
      fill="none" stroke="#392d27" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
      <use href={`${nap}#sill`} />
      <use className="cat-tail" href={`${nap}#tail`} />
      {items.bed ? (
        <g>
          <path fill="#89bba5" d="M68 178c-2-79 382-87 380 1l-5 35c-3 45-361 42-367 9Z" />
          <ellipse fill="#c9e8c4" cx="259" cy="179" rx="190" ry="42" />
          <path stroke="#e6f6dd" strokeDasharray="6 10" d="M101 220q157 38 313-2"/>
        </g>
      ) : <use href={`${nap}#cushion`} />}
      <use href={`${nap}#stars`} />
      {roll ? (
        <g className="cat-belly">
          <path fill="#fffdf3" d="M193 137c9-67 119-101 183-48 43 37 9 111-55 104q-113 2-128-56Z" />
          <path fill="#f4be83" stroke="none" d="M262 114c25-37 83-39 94 0-9 42-68 44-94 0Z" />
          <path fill="#fffdf3" d="M348 110q-17-35 9-48c16-9 33 3 26 22l-6 15m-57 41q-2-36 26-31c19 3 22 19 8 29l-10 11" />
          <path stroke="#ee9e8a" strokeWidth="11" d="m356 84 5-4m-25 47 6-3"/>
          <path fill="#fffdf3" d="M248 99c-22-22-8-64 14-46q8 6 1 21l13 15m-29 60q37 3 48-23c8-21-15-26-25-12l-13 7" />
        </g>
      ) : stretch ? (
        <g>
          <path fill="#fffdf3" d="M164 183c65-8 79-155 171-129 60 17 51 65 62 101 3 11 26 32 7 38-37 11-39-30-59-51-26 61-112 60-154 57Z"/>
          <path fill="#f5a252" stroke="none" d="M296 56q60-17 79 47-36 20-52-7-32 18-27-40Z" />
          <path fill="#fffdf3" d="M271 168q-31 3-76 14c-25 5-21 35 10 34l66-15m-63-33-85 21c-29 6-16 33 5 28l74-14"/>
          <path strokeWidth="3" d="M120 215v-6m9 5v-7m64 8v-7m9 7v-7"/>
        </g>
      ) : (
        <>
          <use href={`${nap}#body`} />
          {asleep && (
            <g>
              <path fill="#a6bce5" d="M216 109q58-66 143-31c35 13 70 63 51 96-10 21-70 23-146 20Z" />
              <path fill="#dbe6f7" d="M218 108q26-24 65-34 20 43 13 122l-36-2Z"/>
              <path fill="#ffdf79" strokeWidth="2.6" d="m342 103 6 12 14 2-11 10 2 14-12-8-13 6 3-14-9-11 14-1Z" />
              <path stroke="#fff9dc" strokeWidth="8" d="m313 99 1 0m47 61h1m19-33h1m-62 37h1" />
            </g>
          )}
          {!coffee && <use href={`${nap}#arm`} />}
        </>
      )}
      <g className="cat-head">
        <use href={`${nap}#face`} />
        {asleep || roll ? <use href={`${nap}#eyes`} /> : stretch ? (
          <path d="m123 137 18 5-16 7m102-20-17 8 17 4" />
        ) : (
          <g fill="#392d27" stroke="none">
            <ellipse cx="134" cy="142" rx="6" ry={resting ? 4 : 9} />
            <ellipse cx="219" cy="135" rx="6" ry={resting ? 4 : 9} />
            {!resting && <path d="M135 139h1m84-8h1" stroke="#fffdf3" />}
          </g>
        )}
        {items.cap && (
          <g transform="rotate(-6 176 83)">
            <path fill="#f9795c" d="M130 95q-1-38 40-37 41-5 45 37Z"/>
            <path fill="#8caf68" d="m171 58-12-14q11-3 19 7 13-7 22 0l-17 8 5 10-15-5-14 7 3-11Z"/>
            <path stroke="#fff4d7" d="M142 81q2-6 7-7" />
          </g>
        )}
      </g>
      <g transform={coffee ? "translate(175 -15)" : undefined}>
        <use href={`${nap}#coffee`} />
        {!coffee && <use className="cat-accent" href={`${nap}#steam`} />}
      </g>
      {coffee && (
        <g>
          <use transform="translate(15 8)" href={`${nap}#arm`} />
          <path d="M249 202q-9-11 3-22l-1 9" />
        </g>
      )}
      {!stretch && !roll && <use transform={coffee ? "translate(36 9)" : undefined} href={`${nap}#paw`} />}
      {asleep && <use className="cat-accent" transform={items.cap ? "translate(-20 -1) scale(.77)" : undefined} href={`${nap}#zzz`} />}
      {items.kite && (
        <g className="cat-charm" strokeWidth="3.2">
          <path d="M312 6v24"/>
          <path fill="#f29268" d="m336 38 17-11-2 23-16-8c-18 20-44 15-54-3 12-21 36-21 55-1Z"/>
          <path d="M295 37h1" strokeWidth="5"/>
          <path d="M306 24q11 12 1 29" />
        </g>
      )}
    </svg>
  );
}

export function NapCat({ language, companion }) {
  const [taps, setTaps] = useState(0);
  useEffect(() => {
    if (!taps) return;
    const timer = setTimeout(() => setTaps(0), 2400);
    return () => clearTimeout(timer);
  }, [taps]);

  const label = language === "zh" ? "摸摸小猫" : "Pet the cat";
  const lines = messages[language];
  const pose = taps ? ["wake", "roll", "stretch"][(taps - 1) % 3] : "rest";
  return (
    <button className="nap" type="button" aria-label={label} title={label}
      onClick={() => setTaps((n) => n + 1)}>
      <CatDrawing companion={companion} pose={pose} />
      <span className="cat-bubble" role="status">{taps > 0 && lines[(taps - 1) % lines.length]}</span>
    </button>
  );
}

// A very short strike followed by the hollow, inharmonic resonances of a wooden block.
function woodenTone(ctx) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .35), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  const modes = [[506, .16, 19], [833, .14, 28], [1460, .06, 48], [2330, .04, 72]];
  for (let i = 0; i < samples.length; i++) {
    const t = i / ctx.sampleRate;
    let value = (Math.random() - .5) * .3 * Math.exp(-500 * t);
    for (const [hz, amplitude, decay] of modes) {
      value += amplitude * Math.sin(2 * Math.PI * hz * t) * Math.exp(-decay * t);
    }
    samples[i] = value * Math.min(t * 1300, 1);
  }
  return buffer;
}

function useKnock(muted) {
  const audio = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    function stop() {
      audio.current?.ctx.close();
      audio.current = null;
    }
    window.addEventListener("jlt:hide", stop);
    return () => {
      window.removeEventListener("jlt:hide", stop);
      stop();
    };
  }, [muted]);

  function play() {
    if (muted || failed) return;
    try {
      if (!audio.current) {
        const ctx = new AudioContext();
        audio.current = { ctx, sound: woodenTone(ctx) };
      }
      const { ctx, sound } = audio.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => setFailed(true));
      const source = ctx.createBufferSource();
      source.buffer = sound;
      source.playbackRate.value = .98 + Math.random() * .04;
      source.connect(ctx.destination);
      source.start();
    } catch {
      setFailed(true);
    }
  }
  return { play, failed };
}

export function WoodenFish({ language, companion, fish }) {
  const zh = language === "zh";
  const { stats, setStats, day } = companion;
  const [showShop, setShowShop] = useState(false);
  const [combo, setCombo] = useState(0);
  const [pops, setPops] = useState([]);
  const comboTimer = useRef(null);
  const lastTap = useRef({ time: 0, count: 0, id: 0 });
  const { play, failed } = useKnock(stats.muted || showShop);
  const level = levels.filter((n) => stats.total >= n).length;
  const next = levels[level];
  const soundLabel = failed ? (zh ? "声音不可用" : "Sound unavailable")
    : stats.muted ? (zh ? "开启声音" : "Enable sound") : (zh ? "静音" : "Mute");
  const achievements = [
    [stats.total > 0, zh ? "初次敲响" : "First tap"],
    [stats.best >= 10, zh ? "十连击" : "10 in a row"],
    [shop.every(({ id }) => id in stats.items), zh ? "集齐装扮" : "Full wardrobe"],
  ];

  useEffect(() => () => clearTimeout(comboTimer.current), []);

  function knock(event) {
    play();
    const now = performance.now();
    const streak = now - lastTap.current.time <= comboWindow ? lastTap.current.count + 1 : 1;
    lastTap.current = { time: now, count: streak, id: lastTap.current.id + 1 };
    clearTimeout(comboTimer.current);
    setCombo(streak);
    comboTimer.current = setTimeout(() => setCombo(0), comboWindow);
    setStats((prev) => ({
      ...prev,
      total: prev.total + 1,
      today: prev.day === day ? prev.today + 1 : 1,
      day,
      best: Math.max(prev.best, streak),
    }));

    const rect = event.currentTarget.getBoundingClientRect();
    const pop = {
      id: lastTap.current.id,
      text: fish.responses[Math.floor(Math.random() * fish.responses.length)],
      x: event.detail ? Math.min(rect.width - 60, Math.max(60, event.clientX - rect.left)) : rect.width / 2,
      y: event.detail ? Math.max(55, event.clientY - rect.top) : rect.height / 2,
    };
    setPops((prev) => [...prev.slice(-6), pop]);
  }

  return (
    <div className="fish-sheet">
      <div className="fish-bar">
        <div>
          <span>{fish.counterLabel}</span>
          <strong>{stats.day === day ? stats.today : 0}</strong>
        </div>
        <div>
          <span>{zh ? "可用功德" : "Balance"}</span>
          <strong>{balance(stats)}</strong>
        </div>
        <button type="button" className="fish-sound" aria-label={soundLabel} title={soundLabel}
          disabled={failed} onClick={() => setStats((prev) => ({ ...prev, muted: !prev.muted }))}>
          {stats.muted || failed ? <VolumeX size={19} /> : <Volume2 size={19} />}
        </button>
      </div>
      {failed && <p className="tool-hint">{soundLabel}</p>}

      {showShop ? (
        <section className="fish-wardrobe">
          <CatDrawing companion={companion} />
          <p className="tool-hint">{zh ? "兑换即穿戴，换下后可免费再穿。" : "Redeem to wear. Reuse for free."}</p>
          {shop.map((item) => {
            const owned = item.id in stats.items;
            const action = !owned ? (zh ? `${item.cost} 功德兑换` : `Redeem · ${item.cost}`)
              : stats.items[item.id] ? (zh ? "换下" : "Remove") : (zh ? "穿戴" : "Equip");
            return (
              <div className="fish-item" key={item.id}>
                <span>{item[language]}</span>
                <button type="button" className="btn-ghost" aria-label={`${action} · ${item[language]}`}
                  disabled={!owned && balance(stats) < item.cost} onClick={() => companion.equip(item)}>
                  {action}
                </button>
              </div>
            );
          })}
        </section>
      ) : (
        <>
          <div className="choice-row">
            {fish.modes.map((name, i) => (
              <button type="button" key={name} aria-pressed={stats.mode === i}
                onClick={() => setStats((prev) => ({ ...prev, mode: i }))}>
                {name}
              </button>
            ))}
          </div>
          <button type="button" className="fish-drum" onClick={knock} aria-label={fish.cta}>
            {pops.map((pop) => (
              <span key={pop.id} className="fish-pop" style={{ left: pop.x, top: pop.y }}
                onAnimationEnd={() => setPops((prev) => prev.filter((item) => item.id !== pop.id))}>
                {pop.text}
              </span>
            ))}
            <ToolArt id="fish" />
            <strong>{fish.cta} <span>+1</span></strong>
            <span className="fish-mode">{combo > 1
              ? `${zh ? "连击" : "Combo"} × ${combo}` : fish.modes[stats.mode]}</span>
          </button>
          <div className="fish-rank">
            <b>Lv. {level}</b>
            <progress value={stats.total} max={next ?? levels.at(-1)}
              aria-label={zh ? "等级进度" : "Level progress"} />
            <span>{stats.total}{next && ` / ${next}`} {zh ? "次" : "taps"}</span>
          </div>
          <p className="tool-hint">{zh
            ? `间隔不超过 1.2 秒算连击，最高 ${stats.best} 连击。等级看累计次数。`
            : `Tap within 1.2s to chain. Best × ${stats.best}. Total taps set your level.`}</p>
        </>
      )}

      <button type="button" className="fish-shop-link" onClick={() => setShowShop(!showShop)}>
        {showShop ? <><ChevronLeft size={17} />{zh ? "继续敲木鱼" : "Back to tapping"}</>
          : <><Gift size={18} />{zh ? "用功德给猫换装" : "Spend merit on cat outfits"}<ChevronRight size={17} /></>}
      </button>

      <ul className="fish-awards">
        {achievements.map(([earned, label]) => (
          <li key={label} className={earned ? "earned" : ""}>
            <Award size={17} aria-hidden="true" />
            <span className="sr-only">{earned ? (zh ? "已达成" : "Earned") : (zh ? "未达成" : "Locked")}</span>
            {label}
          </li>
        ))}
      </ul>
      {companion.localOnly && <p className="tool-hint">{zh ? "无法写入浏览器，进度仅本次有效。" : "Storage unavailable. Session only."}</p>}
    </div>
  );
}

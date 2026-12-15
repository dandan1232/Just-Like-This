import { useEffect, useRef, useState } from "react";
import {
  CloudRain, Coffee, Flame, Heart, LockKeyhole, Pause, Play, RotateCcw,
  Scissors, Sparkles, Trash2, Volume2, VolumeX, Waves,
} from "lucide-react";
import { createPlayer } from "./relaxAudio";
import "./relax.css";

function useSounds() {
  const [player, setPlayer] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!player) return;
    const hide = () => setPlayer(null);
    window.addEventListener("jlt:hide", hide);
    return () => {
      window.removeEventListener("jlt:hide", hide);
      player.close();
    };
  }, [player]);

  function start(play) {
    function fail() {
      setPlayer(null);
      setFailed(true);
    }
    let audio = player;
    try {
      audio ??= createPlayer(fail);
      play(audio);
      setPlayer(audio);
      setFailed(false);
    } catch {
      if (!player) audio?.close();
      fail();
    }
  }
  return { player, failed, start, stop: () => setPlayer(null) };
}

function SoundError({ zh }) {
  return <p className="tool-hint" role="alert">{zh ? "暂时放不出声音，请检查浏览器的声音权限。" : "Can’t play audio. Check sound permissions in your browser."}</p>;
}

const BUBBLES = 30;

export function Bubbles({ language }) {
  const zh = language === "zh";
  const [popped, setPopped] = useState(new Set());
  const [sound, setSound] = useState(true);
  const audio = useSounds();

  function pop(i) {
    if (popped.has(i)) return;
    setPopped((prev) => new Set(prev).add(i));
    if (sound && !audio.failed) audio.start((player) => player.pop());
  }

  function drag(event) {
    if (!(event.buttons & 1)) return;
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-bubble]");
    if (cell && event.currentTarget.contains(cell)) pop(Number(cell.dataset.bubble));
  }

  return (
    <div className="tool-stack">
      <div className="wrap-heading">
        <span role="status">{popped.size} / {BUBBLES}</span>
        <button
          type="button" className="btn-ghost" aria-pressed={sound}
          onClick={() => {
            if (sound) audio.stop();
            else if (audio.failed) audio.start(() => {});
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          {zh ? "音效" : "Sound"}
        </button>
      </div>
      <div className="wrap-sheet" onPointerMove={drag}>
        {Array.from({ length: BUBBLES }, (_, i) => (
          <button
            type="button" key={i} data-bubble={i}
            aria-label={`${zh ? "泡泡" : "Bubble"} ${i + 1}`}
            aria-disabled={popped.has(i)}
            onPointerDown={(event) => { if (event.button === 0) pop(i); }}
            onClick={(event) => { if (event.detail === 0) pop(i); }}
          />
        ))}
      </div>
      <p className="tool-hint" role="status">
        {popped.size === BUBBLES
          ? zh ? "捏完了，手指辛苦了。" : "All popped. Nice work, fingers."
          : zh ? "点一下，或者划过去，一排都解压。" : "Tap one or swipe across a whole row."}
      </p>
      <button type="button" className="btn-primary" onClick={() => setPopped(new Set())}>
        <RotateCcw size={16} />{zh ? "再来一张" : "Fresh sheet"}
      </button>
      {audio.failed && <SoundError zh={zh} />}
    </div>
  );
}

const tracks = [
  ["rain", CloudRain, "雨声", "Rain", "#a7d5ed"],
  ["fire", Flame, "壁炉", "Fire", "#ffa47b"],
  ["waves", Waves, "海浪", "Waves", "#8fd4be"],
  ["cafe", Coffee, "咖啡馆", "Café", "#efc07a"],
];

export function NoiseRoom({ language }) {
  const zh = language === "zh";
  const audio = useSounds();
  const [levels, setLevels] = useState({ rain: 45, fire: 50, waves: 42, cafe: 40 });
  const [selected, setSelected] = useState([]);
  const active = audio.player ? selected : [];

  function toggle(name) {
    const enabled = active.includes(name);
    const next = enabled ? active.filter((track) => track !== name) : [...active, name];
    setSelected(next);
    if (!next.length) audio.stop();
    else audio.start((player) => player.mix(name, enabled ? 0 : levels[name]));
  }

  return (
    <div className="tool-stack">
      <p className="tool-hint">{zh ? "点图标开关声音，拖动滑块调音量。可以同时开好几种。" : "Tap a sound to switch it on or off. Mix as many as you like."}</p>
      <div className="sound-mixer">
        {tracks.map(([name, Icon, cn, en, tint]) => {
          const label = zh ? cn : en;
          const enabled = active.includes(name);
          return (
            <div key={name} className="sound-track" style={{ "--tint": tint }}>
              <button type="button" aria-pressed={enabled} onClick={() => toggle(name)}>
                <span><Icon size={22} /></span>
                {label}
                {enabled ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <input
                type="range" min="0" max="100" value={levels[name]}
                aria-label={label + (zh ? "音量" : " volume")}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setLevels({ ...levels, [name]: value });
                  if (enabled) audio.player.mix(name, value);
                }}
              />
              <span>{levels[name]}%</span>
            </div>
          );
        })}
      </div>
      <button
        type="button" className="btn-primary"
        onClick={() => {
          if (audio.player) return audio.stop();
          const next = selected.length ? selected : ["rain"];
          setSelected(next);
          audio.start((player) => next.forEach((name) => player.mix(name, levels[name])));
        }}
      >
        {audio.player ? <Pause size={17} /> : <Play size={17} />}
        {audio.player ? (zh ? "全部暂停" : "Pause all") : (zh ? "播放" : "Play")}
      </button>
      {audio.failed ? <SoundError zh={zh} /> : (
        <p className="tool-hint">{zh ? "关闭小屋，声音也会停下。" : "Close the room to stop playback."}</p>
      )}
    </div>
  );
}

function PaperBin() {
  return (
    <svg aria-hidden="true" viewBox="0 0 140 104" className="paper-bin" fill="none" stroke="#392d27" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="70" cy="95" rx="55" ry="7" fill="#8b5336" opacity=".13" stroke="none" />
      <path d="M24 19q45-13 92 0l-13 71q-30 11-66 0Z" fill="#ffd573" />
      <path d="m31 26 11 59m58-56-10 59" strokeWidth="6" stroke="#ffebad" />
      <path d="M19 14q49-6 101 0l-1 14q-49-4-99 1Z" fill="#ffe4a3" />
      <path d="M53 52v4m33-4v4m-22 4q6 7 12 0" strokeWidth="4" />
      <path d="M46 63h5m38 0h5" stroke="#ef936f" strokeWidth="6" />
      <path d="M14 45 6 39m7 19-9 1m121-14 10-8m-8 21 10 1" strokeWidth="3" />
    </svg>
  );
}

export function Shredder({ language, bin = false }) {
  const zh = language === "zh";
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("ready");
  const timer = useRef(null);
  const busy = phase === "busy";
  const label = zh ? "写下想丢掉的烦恼" : "Write down a worry";
  const action = bin ? (zh ? "揉成团，扔掉" : "Scrunch and toss") : (zh ? "粉碎烦恼" : "Shred it");

  useEffect(() => () => clearTimeout(timer.current), []);

  function discard() {
    if (!text.trim() || busy) return;
    setPhase("busy");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => {
      setText("");
      setPhase("done");
    }, reduced ? 100 : 1400);
  }

  return (
    <div className="tool-stack">
      <div className={`worry-stage ${bin ? "worry-toss" : "worry-shred"}`} data-phase={phase}>
        <div className="worry-feed">
          <textarea
            aria-label={label} placeholder={label + "…"} value={text} readOnly={busy}
            autoComplete="off" spellCheck="false" maxLength={240}
            onChange={(event) => {
              setPhase("ready");
              setText(event.target.value);
            }}
          />
          {bin && busy && (
            <svg className="worry-ball" viewBox="0 0 60 60" aria-hidden="true" fill="#ffefbb" stroke="#392d27" strokeWidth="2.8" strokeLinejoin="round">
              <path d="m3 31 4-16 12-6 9 1 7-6 18 10-1 8 6 10-7 18-13 1-9 6-17-5-7-9Z" />
              <path d="m7 15 14 10-8 14 14 1 4 13m-10-28 9 5 6-20 6 15 9 3-12 8 8 11" fill="none" />
            </svg>
          )}
        </div>
        {bin ? <PaperBin /> : (
          <div className="paper-machine" aria-hidden="true">
            <div className="paper-slot"><i /><i /><i /></div>
            {busy && (
              <div className="paper-strips">
                {Array.from({ length: 15 }, (_, i) => (
                  <i key={i} style={{ animationDelay: `${200 + i % 4 * 38}ms`, "--tilt": `${(i % 5 - 2) * 3}deg` }} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <p role="status" className="tool-hint worry-caption">
        {phase === "done" ? (
          zh ? "烦恼已清空，这口气可以松了。" : "Gone. Time for a long exhale."
        ) : (
          <><LockKeyhole size={14} />{zh ? "只在这里写，不保存，也不上传。" : "Your words stay here, unsaved and offline."}</>
        )}
      </p>
      <button type="button" className="btn-primary" onClick={discard} disabled={!text.trim() || busy}>
        {bin ? <Trash2 size={17} /> : <Scissors size={17} />}{action}
      </button>
    </div>
  );
}

// Friends / partners, then easy / bold. Each row pairs the same prompt in both languages.
const rounds = [
  {
    truth: [
      ["最近一次笑到停不下来，是因为什么？", "What last gave you the giggles?"],
      ["哪道菜能让你立刻想起小时候？", "Which dish takes you straight back to childhood?"],
      ["如果这群人开家店，你会负责什么？", "If this group ran a shop, what would be your job?"],
      ["哪件小事值得你给自己颁个奖？", "What tiny achievement deserves a medal?"],
      ["如果明天放假，你最想拉大家去哪？", "If tomorrow were a holiday, where would you take us?"],
    ],
    dare: [
      ["用天气预报的语气播报今天的心情。", "Present your mood as a weather forecast."],
      ["给手边的一件东西取名，介绍它的超能力。", "Name an object nearby and introduce its superpower."],
      ["演一只听到开罐头声的猫。", "Act like a cat hearing a can open."],
      ["用三个动作演出一部电影，让大家猜。", "Mime a movie in three gestures. Let the room guess."],
      ["用新闻主播的声音点一杯奶茶。", "Order bubble tea in your best newsreader voice."],
    ],
  },
  {
    truth: [
      ["你曾经把哪件事装得很懂，后来偷偷去查了？", "What did you pretend to understand, then look up later?"],
      ["第一次见面时，大家最容易误会你哪一点？", "What do people often get wrong about you at first?"],
      ["讲一件当时尴尬、现在想笑的事。", "Which awkward moment can you laugh about now?"],
      ["最想偷偷学会哪个朋友的什么本事？", "Which friend’s talent would you love to borrow?"],
      ["你为逃过一次早起，想过最离谱的办法是什么？", "What’s your most elaborate excuse for sleeping in?"],
    ],
    dare: [
      ["即兴唱两句，歌词里要有冰箱和月亮。", "Sing two lines about a fridge and the moon."],
      ["假装自己是导游，带大家参观这张桌子。", "Give us a grand guided tour of this table."],
      ["给自己的拖延症办一场颁奖礼，发表获奖感言。", "Accept a lifetime achievement award for procrastination."],
      ["一分钟内编出一段全员都有角色的小故事。", "Invent a story in a minute with a role for everyone here."],
      ["用三种不同的情绪说“外卖到了”。", "Say “food’s here” with three different emotions."],
    ],
  },
  {
    truth: [
      ["第一次注意到对方时，记住了哪个细节？", "What small detail did you first notice about your partner?"],
      ["想把哪一次约会原封不动再过一遍？", "Which date would you relive exactly as it was?"],
      ["对方说过哪句平常的话让你很安心？", "What everyday words from your partner put you at ease?"],
      ["你们的生活配哪首歌最合适？", "Which song belongs on the soundtrack of your life together?"],
      ["如果一起养只猫，你会给它取什么名字？", "What would you call a cat you adopted together?"],
    ],
    dare: [
      ["给两个人的周末计划起个电影名。", "Give your weekend together a movie title."],
      ["用三个词描述对方最可爱的样子。", "Describe your partner at their cutest in three words."],
      ["学对方最常说的一句话，让对方猜场景。", "Say a familiar line of your partner’s. Can they guess the scene?"],
      ["用手比划你们第一次一起吃的东西。", "Mime the first thing you ate together."],
      ["设计一个只属于你们的打招呼动作。", "Invent a greeting just for the two of you."],
    ],
  },
  {
    truth: [
      ["哪一刻让你想把对方介绍给重要的人？", "When did you want to introduce your partner to someone important?"],
      ["你最希望对方理解你哪种小脾气？", "Which little quirk do you wish your partner understood better?"],
      ["你一直想说、又有点不好意思说的感谢是什么？", "What have you felt a little too shy to say thank you for?"],
      ["未来一年，你最想和对方一起试一次什么？", "What would you love to try together in the coming year?"],
      ["如果再遇见一次，你会怎么打招呼？", "If you met for the first time again, how would you say hello?"],
    ],
    dare: [
      ["现场配音，预告十年后你们一起度过的某个早晨。", "Narrate a trailer for a morning together ten years from now."],
      ["不说“喜欢”和“爱”，用一句话告白。", "Declare your feelings without saying “like” or “love”."],
      ["用对方的名字编两句诗，押韵随缘。", "Make up two lines of poetry using your partner’s name."],
      ["重演一次心动瞬间，两个人的台词都由你来。", "Reenact a moment that made you blush. Play both parts."],
      ["现场策划一场零预算约会，再正式邀请对方。", "Plan a zero-budget date on the spot and extend a formal invitation."],
    ],
  },
];

export function Party({ language }) {
  const zh = language === "zh";
  const [audience, setAudience] = useState(0);
  const [difficulty, setDifficulty] = useState(0);
  const [card, setCard] = useState(null);
  const groups = [
    [zh ? "一起玩的人" : "Players", zh ? ["朋友", "情侣"] : ["Friends", "Couples"], audience, setAudience],
    [zh ? "难度" : "Difficulty", zh ? ["轻松", "挑战"] : ["Easy", "Bold"], difficulty, setDifficulty],
  ];
  const types = { truth: zh ? "真心话" : "Truth", dare: zh ? "大冒险" : "Dare" };

  function draw(type) {
    const choices = rounds[audience * 2 + difficulty][type].filter((item) => item !== card?.item);
    setCard({ type, item: choices[Math.floor(Math.random() * choices.length)] });
  }

  return (
    <div className="tool-stack">
      <div className="party-options">
        {groups.map(([name, labels, selected, setSelected]) => (
          <div key={name} className="choice-row" role="group" aria-label={name}>
            {labels.map((label, i) => (
              <button
                key={label} type="button" aria-pressed={selected === i}
                onClick={() => {
                  if (selected !== i) {
                    setSelected(i);
                    setCard(null);
                  }
                }}
              >{label}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="party-card" role="status" data-type={card?.type}>
        <span>{card ? types[card.type] : zh ? "轮到你啦" : "Your turn"}</span>
        <p key={card?.item[0]}>
          {card ? card.item[zh ? 0 : 1] : zh ? "说个真心话，还是来场大冒险？" : "Truth or dare?"}
        </p>
      </div>
      <div className="party-actions">
        <button type="button" className="btn-primary" onClick={() => draw("truth")}>
          <Heart size={17} />{types.truth}
        </button>
        <button type="button" className="btn-primary" onClick={() => draw("dare")}>
          <Sparkles size={17} />{types.dare}
        </button>
      </div>
      <p className="tool-hint">{zh ? "不想答就再抽，跳过不扣分。" : "Draw again to skip. No points lost."}</p>
    </div>
  );
}

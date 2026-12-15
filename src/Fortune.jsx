import { useState } from "react";
import { Download, Sparkles } from "lucide-react";
import nap from "./nap.svg";

const fortunes = {
  zh: [
    ["散个步", "抢着加班"], ["约朋友喝茶", "反复读群消息"], ["准点下班", "给自己加戏"],
    ["清空购物车", "冲动下单"], ["专心摸鱼", "主动揽活"], ["早点睡觉", "深夜复盘"],
    ["夸夸自己", "和别人比进度"], ["听一首老歌", "把闹钟当歌听"], ["主动说想念", "猜别人心思"],
    ["吃顿热饭", "把会议当午餐"], ["学点小东西", "给周末排满课"],
  ],
  en: [
    ["Take a stroll", "Overtime"], ["Tea with friends", "Rereading chats"], ["Leave on time", "Overthinking"],
    ["Clear your cart", "Impulse buys"], ["Take a break", "Extra tasks"], ["An early night", "Late-night reviews"],
    ["Celebrate a win", "Comparisons"], ["An old favorite", "The snooze loop"], ["Say you miss them", "Mind reading"],
    ["A hot meal", "Lunch meetings"], ["Learn one thing", "Overbooking"],
  ],
};

async function downloadCard({ label, item, day, advice, fields, zh }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  const image = new Image();
  image.src = nap;
  await image.decode();
  const ink = "#392d27";
  function text(value, y, size, weight = 600, color = ink) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = weight + " " + size + 'px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(value, 540, y, 810);
  }
  function box(x, y, w, h, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 44);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.fillStyle = item.colorHex;
  ctx.fillRect(0, 0, 1080, 1350);
  box(46, 46, 988, 1258, "#fffbf3");
  text(label + "   /   " + day, 147, 37);
  ctx.drawImage(image, 174, 176, 732, 369);
  text(item.title, 662, 92, 900);
  text(item.keyword, 738, 41, 700, "#914829");
  text(item.note, 831, 37, 500);
  box(96, 908, 888, 225, item.colorHex);
  text(fields.energy + "  " + item.energy + "     ·     " + fields.luckyColor + "  " + item.luckyColor, 984, 34);
  text(advice.join("     /     "), 1070, 38, 700);
  text(zh ? "就这样吧   ·   明天见" : "Just Like This   ·   See you tomorrow", 1232, 34);
  const link = document.createElement("a");
  link.download = "just-like-this-" + day + ".png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export default function Fortune({ language, content, date }) {
  const zh = language === "zh";
  const { pool, fields } = content;
  const [extra, setExtra] = useState(null);
  const [failed, setFailed] = useState(false);
  const [year, month, day] = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  const stamp = [year, month, day].map(n => String(n).padStart(2, "0")).join("-");
  const seed = Date.UTC(year, month - 1, day) / 86400000;
  const daily = pool[seed % pool.length];
  const item = extra ?? daily;
  const pair = fortunes[language][seed % fortunes[language].length];
  const advice = [(zh ? "宜  " : "✓  ") + pair[0], (zh ? "忌  " : "×  ") + pair[1]];
  const label = extra ? (zh ? "加签" : "Bonus draw") : content.title;
  return (
    <div className="tool-stack">
      <div key={item.title} className="fortune-card animate-popIn">
        <div className="fortune-top">
          <span className="chip">{label}</span>
          <span className="fortune-keyword">{stamp}</span>
        </div>
        <h3 aria-live="polite" className="fortune-title">{item.title}</h3>
        <p className="fortune-note"><strong>{item.keyword}</strong> · {item.note}</p>
        <div className="fortune-grid">
          {["energy", "luckyColor", "luckyItem"].map((key) =>
            <div className="fortune-item" key={key}>
              <span className="fortune-label">{fields[key]}</span>
              <span className="fortune-value">
                {key === "luckyColor" && <span className="fortune-swatch" style={{ "--swatch": item.colorHex }} />}
                {item[key]}
              </span>
            </div>
          )}
        </div>
        <div className="fortune-advice">
          {advice.map((line) => <span key={line}>{line}</span>)}
        </div>
      </div>
      <div className="work-actions">
        <button type="button" className="btn-primary" onClick={async () => {
          setFailed(false);
          try {
            await downloadCard({ label, item, day: stamp, advice, fields, zh });
          } catch {
            setFailed(true);
          }
        }}>
          <Download size={16} />{zh ? "保存分享图" : "Save card"}
        </button>
        <button type="button" className="btn-ghost" onClick={() => {
          const other = pool.filter((entry) => entry !== daily && entry !== extra);
          setExtra(other[Math.floor(Math.random() * other.length)]);
        }}>
          <Sparkles size={16} />{extra ? content.cta : (zh ? "抽个加签" : "Bonus draw")}
        </button>
        {extra && <button type="button" className="btn-ghost" onClick={() => setExtra(null)}>
          {zh ? "回到今日签" : "Today’s draw"}
        </button>}
      </div>
      {failed && <p role="alert">{zh ? "图片生成失败，请稍后重试。" : "Couldn’t create the card. Please retry."}</p>}
    </div>
  );
}

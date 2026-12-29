import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { usePreference } from "./Home";
import "./work-tools.css";

function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  return now;
}

const pad = (n) => String(n).padStart(2, "0");
const clock = (seconds) => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(":");
const midnight = (date) => new Date(date).setHours(0, 0, 0, 0);

export function useWork() {
  // Keep salary and time on this page only. A running break survives closing the tool.
  const [settings, setSettings] = useState({ salary: "", days: "22", hours: "8" });
  const [timer, setTimer] = useState({ since: 0, elapsed: 0, day: 0 });
  const { salary, days, hours } = settings;
  const valid = Number(salary) > 0 && salary <= 1e9 && days >= 1 && days <= 31 && hours >= 1 && hours <= 24;
  const rate = valid ? salary / (days * hours) : 0;
  return { settings, setSettings, rate, timer, setTimer };
}

function SalaryFields({ work, zh, children }) {
  const { settings, setSettings } = work;
  const field = (key, label, max, hint) => (
    <label>
      {label}
      <input type="number" inputMode="decimal" min={key === "salary" ? 0.01 : 1} max={max} step="any"
        placeholder={hint} value={settings[key]} disabled={Boolean(work.timer.since)}
        onChange={(event) => setSettings({ ...settings, [key]: event.target.value })} />
    </label>
  );
  return (
    <>
      <div className="input-row">
        {children}
        {field("salary", zh ? "月薪（元）" : "Monthly pay (¥)", 1e9, "¥")}
        {field("days", zh ? "每月工作天数" : "Workdays / month", 31)}
        {field("hours", zh ? "每天工作小时" : "Hours / day", 24)}
      </div>
      {settings.salary && !work.rate && <p className="tool-hint" role="alert">
        {zh ? "请填写有效的月薪、每月 1–31 天和每天 1–24 小时。" : "Check the salary, days (1–31) and hours (1–24)."}
      </p>}
    </>
  );
}

export function CostInHours({ language, work }) {
  const [price, setPrice] = useState("");
  const zh = language === "zh";
  const hours = price > 0 && price <= 1e9 && work.rate ? price / work.rate : 0;
  return (
    <details className="purchase-cost">
      <summary>{zh ? "买它要上多久的班？" : "How many hours of work is that?"}</summary>
      <SalaryFields work={work} zh={zh}>
        <label>{zh ? "价格（元）" : "Price (¥)"}
          <input type="number" min=".01" max="1000000000" step=".01" inputMode="decimal"
            placeholder="¥" value={price} onChange={(event) => setPrice(event.target.value)} />
        </label>
      </SalaryFields>
      <p className="tool-hint" role="status">
        {hours ? (zh ? `约需工作 ${hours.toFixed(2)} 小时，折合 ${(hours / work.settings.hours).toFixed(2)} 个工作日。`
          : `About ${hours.toFixed(2)} work hours, or ${(hours / work.settings.hours).toFixed(2)} workdays.`)
          : (zh ? "输入价格和月薪试算，月薪仅在当前页面使用。" : "Enter a price and salary. Pay stays on this page.")}
      </p>
      {work.timer.since > 0 && <p className="tool-hint">{zh ? "暂停摸鱼计时后可修改工资。" : "Pause the break timer to edit pay."}</p>}
    </details>
  );
}

function elapsedToday(timer, now) {
  const today = midnight(now);
  const running = timer.since ? Math.max(0, now - Math.max(timer.since, today)) : 0;
  return running + (timer.day === today ? timer.elapsed : 0);
}

export function BreakPay({ language, work }) {
  const zh = language === "zh";
  const now = useNow();
  const { rate, timer, setTimer } = work;
  const ms = elapsedToday(timer, now);
  function toggle() {
    const time = Date.now();
    setTimer({ day: midnight(time), elapsed: elapsedToday(timer, time), since: timer.since ? 0 : time });
  }
  return (
    <div className="tool-stack">
      <div className="time-ticket" role="timer">
        <span>{zh ? "今日带薪摸鱼" : "Today's paid breaks"}</span>
        <strong>¥ {(rate * ms / 3600000).toFixed(2)}</strong>
        <b>{clock(Math.floor(ms / 1000))}</b>
      </div>
      <SalaryFields zh={zh} work={work} />
      <p className="tool-hint">
        {rate > 0 && (zh ? `按时薪 ¥${rate.toFixed(2)} 估算。 ` : `Estimated at ¥${rate.toFixed(2)}/h. `)}
        {zh ? "关闭工具仍计时，跨天重新累计，刷新页面清空。" : "Keeps running when closed. Resets at midnight or on reload."}
      </p>
      <div className="work-actions">
        <button className="btn-primary" type="button" disabled={!rate} onClick={toggle}>
          {timer.since ? <Pause size={17} /> : <Play size={17} />}
          {timer.since ? (zh ? "暂停" : "Pause") : ms ? (zh ? "继续" : "Resume") : (zh ? "开始摸鱼" : "Start break")}
        </button>
        <button type="button" className="btn-ghost" disabled={!ms && !timer.since}
          onClick={() => setTimer({ elapsed: 0, since: 0, day: 0 })}>
          <RotateCcw size={15} />{zh ? "清零" : "Reset"}
        </button>
      </div>
    </div>
  );
}

function remaining(ms, zh) {
  const seconds = Math.ceil(ms / 1000);
  const days = Math.floor(seconds / 86400);
  return (days ? days + (zh ? " 天 " : "d ") : "") + clock(seconds % 86400);
}

const defaultRestDays = [6, 0];
const standardWeekend = days => days.length === 2 && days.includes(6) && days.includes(0);

export function countdowns(now, end, payday, zh, restDays = defaultRestDays) {
  const date = new Date(now);
  const [h, m] = end.split(":").map(Number);
  const today = new Date(now).setHours(h, m, 0, 0);
  // Time off begins when the shift before the next rest day ends.
  const nextBreak = new Date(today);
  for (let offset = 1; offset <= 7; offset++) {
    if (restDays.includes((date.getDay() + offset) % 7)) {
      nextBreak.setDate(date.getDate() + offset - 1);
      break;
    }
  }
  const resting = restDays.includes(date.getDay()) || now >= nextBreak.getTime();
  const greeting = standardWeekend(restDays)
    ? (zh ? "周末愉快" : "Weekend!")
    : (zh ? "休息愉快" : "Enjoy your break!");
  const payDate = (month) => {
    const lastDay = new Date(date.getFullYear(), month + 1, 0).getDate();
    return new Date(date.getFullYear(), month, Math.min(payday, lastDay)).getTime();
  };
  let pay = payDate(date.getMonth());
  if (pay < midnight(now)) pay = payDate(date.getMonth() + 1);
  return [
    now >= today || resting ? (zh ? "下班啦！" : "Off duty!") : remaining(today - now, zh),
    resting ? greeting : remaining(nextBreak.getTime() - now, zh),
    pay === midnight(now) ? (zh ? "今天发薪" : "Payday!") : remaining(pay - now, zh),
  ];
}

export function Countdown({ language, end, setEnd, payday, setPayday }) {
  const now = useNow();
  const zh = language === "zh";
  const [restDays, setRestDays, persisted] = usePreference("rest-days", defaultRestDays, days =>
    Array.isArray(days) && days.length > 0 && new Set(days).size === days.length &&
    days.every(day => Number.isInteger(day) && day >= 0 && day < 7));
  const weekdays = zh ? ["周日", "周一", "周二", "周三", "周四", "周五", "周六"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const breakLabel = standardWeekend(restDays) ? (zh ? "距离周末" : "Weekend") : (zh ? "距离休息" : "Time off");
  const [off, untilBreak, pay] = countdowns(now, end, payday, zh, restDays);
  return (
    <div className="tool-stack">
      <div className="time-ticket" role="timer">
        <span>{zh ? "距离下班" : "Off work"}</span>
        <strong>{off}</strong>
        <div className="time-pair">
          <div>{breakLabel}<b>{untilBreak}</b></div>
          <div>{zh ? "距离发薪" : "Payday"}<b>{pay}</b></div>
        </div>
      </div>
      <div className="input-row">
        <label>{zh ? "下班时间" : "Finish time"}
          <input type="time" value={end} onChange={(event) => setEnd(event.target.value || "18:00")} />
        </label>
        <label>{zh ? "每月发薪日" : "Monthly payday"}
          <select value={payday} onChange={(event) => setPayday(Number(event.target.value))}>
            {Array.from({ length: 31 }, (_, i) => <option value={i + 1} key={i}>{i + 1}{zh ? " 日" : ""}</option>)}
          </select>
        </label>
      </div>
      <fieldset className="rest-days">
        <legend>{zh ? "每周休息日" : "Weekly days off"}</legend>
        <div className="choice-row">
          {[1, 2, 3, 4, 5, 6, 0].map(day => {
            const selected = restDays.includes(day);
            return <button key={day} type="button" aria-pressed={selected}
              disabled={selected && restDays.length === 1}
              onClick={() => setRestDays(selected ? restDays.filter(d => d !== day) : [...restDays, day])}>
              {weekdays[day]}
            </button>;
          })}
        </div>
        <button type="button" className="menu-reset" onClick={() => setRestDays(defaultRestDays)}>
          {zh ? "恢复周六、周日双休" : "Reset to Sat and Sun"}
        </button>
      </fieldset>
      <p className="tool-hint">{zh
        ? "至少选一天。休息从前一天下班时开始，不含节假日调休。小月按月末发薪。"
        : "Choose at least one day. Time off starts at the end of the previous shift. No holiday adjustments. Short months pay on the last day."}</p>
      {!persisted && <p role="alert" className="tool-hint">
        {zh ? "浏览器无法保存休息日，关闭工具后更改会丢失。" : "Days off cannot be saved in this browser."}
      </p>}
    </div>
  );
}

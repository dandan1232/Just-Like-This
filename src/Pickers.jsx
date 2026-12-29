import { useEffect, useRef, useState } from "react";
import { Plus, RotateCw, X } from "lucide-react";
import { usePreference } from "./Home";
import ToolArt from "./ToolArt";
import "./pickers.css";

const colors = ["#ffd67b", "#aad6c4", "#fda896", "#b1cff3", "#f1bada", "#c7e399", "#eeae77", "#c9b6ec"];
const choose = (items) => items[Math.floor(Math.random() * items.length)];

function validOptions(rows) {
  return Array.isArray(rows) && rows.length >= 2 && rows.length <= colors.length &&
    rows.every(row => typeof row?.name === "string" && row.name.trim() && row.name.length <= 28 &&
      typeof row.weight === "string" && +row.weight >= 1 && +row.weight <= 99 && Number.isInteger(+row.weight));
}

function validTemplates(value) {
  return Array.isArray(value) && value.every(item =>
    typeof item?.title === "string" && item.title.trim() && item.title.length <= 36 && validOptions(item.rows));
}

export function Wheel({ language }) {
  const zh = language === "zh";
  const timer = useRef(null);
  const [templates, setTemplates, persisted] = usePreference("wheel-templates", [], validTemplates);
  const [selected, setSelected] = useState(templates[0]?.title ?? "");
  const [title, setTitle] = useState(selected);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [rows, setRows] = useState(() => templates[0]?.rows ??
    (zh ? ["去散步", "看电影", "打个盹", "喝杯茶"] : ["Walk", "Movie", "Nap", "Tea"])
      .map((name) => ({ name, weight: "1" })));
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const valid = validOptions(rows);
  const cleanTitle = title.trim();
  const duplicate = selected !== cleanTitle && templates.some(item => item.title === cleanTitle);
  const shareText = rows.map(({ name, weight }) =>
    `${name.trim()} · ${zh ? "权重" : "weight"} ${Number(weight)}`).join("\n");
  const weights = rows.map(({ weight }) => valid ? Number(weight) : 1);
  const total = weights.reduce((sum, w) => sum + w, 0);
  let cursor = 0;
  const slices = weights.map((weight, i) => {
    const from = cursor;
    cursor += weight;
    return { from: from / total, to: cursor / total, center: 180 * (from + cursor) / total, color: colors[i] };
  });
  const gradient = slices.map(s => s.color + " " + (s.from * 100) + "% " + (s.to * 100) + "%").join(", ");
  useEffect(() => () => clearTimeout(timer.current), []);

  function edit(next) {
    setRows(next);
    setPreview(false);
    setMessage("");
    setResult(null);
    setAngle(0);
  }

  function loadTemplate(value) {
    const template = templates.find(item => item.title === value);
    setSelected(value);
    setTitle(value);
    if (template) edit(template.rows);
    else edit(rows);
  }

  function saveTemplate(rename) {
    if (!cleanTitle || duplicate || !valid) return;
    const savedRows = rename ? templates.find(item => item.title === selected).rows : rows;
    const template = { title: cleanTitle, rows: savedRows.map(({ name, weight }) => ({ name: name.trim(), weight })) };
    const previous = rename ? selected : cleanTitle;
    setTemplates([template, ...templates.filter(item => item.title !== previous)]);
    setSelected(cleanTitle);
    setTitle(cleanTitle);
    setMessage(rename ? "renamed" : "saved");
  }

  async function share(copy) {
    try {
      if (copy) await navigator.clipboard.writeText(shareText);
      else await navigator.share({ text: shareText });
      setMessage(copy ? (zh ? "已复制选项和权重。" : "Options and weights copied.") : "");
    } catch (error) {
      if (error?.name !== "AbortError") setMessage(zh ? "请手动复制预览文字。" : "Copy the preview text manually.");
    }
  }

  function spin(event) {
    event.preventDefault();
    if (timer.current || !valid) return;
    const roll = Math.random();
    const index = slices.findIndex((s) => roll < s.to);
    // Stop at the middle of the chosen sector so the pointer is unambiguous.
    const stop = (Math.floor(angle / 360) + 5) * 360 - slices[index].center;
    setResult(null);
    setAngle(stop);
    setSpinning(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setSpinning(false);
      setResult(index);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 2350);
  }

  return (
    <form className="tool-stack wheel-form" onSubmit={spin}>
      <div className="wheel-layout">
        <div className="wheel-stage">
          <div className={spinning ? "spin-wheel spinning" : "spin-wheel"}
            style={{ background: "conic-gradient(" + gradient + ")", transform: `rotate(${angle}deg)` }} aria-hidden="true">
            {slices.map(({ center, to, from }, i) => {
              const label = rows[i].name.trim();
              const full = to - from >= .18 && label.length <= 5 && label;
              return (
                <span key={i} style={{ transform: `rotate(${center}deg)` }}>
                  {to - from > .055 && (full || i + 1)}
                </span>
              );
            })}
          </div>
          <div className="wheel-axle" />
        </div>
        <fieldset className="wheel-inputs" disabled={spinning}>
          <legend>{zh ? "选项与权重" : "Options and weights"}</legend>
          {rows.map(({ name, weight }, i) => {
            const update = (change) => edit(rows.map((row, j) => i === j ? { ...row, ...change } : row));
            return (
              <div key={i}>
                <b style={{ background: colors[i] }}>{i + 1}</b>
                <input maxLength={28} required value={name} autoComplete="off"
                  aria-label={(zh ? "选项 " : "Option ") + (i + 1)}
                  onChange={e => update({ name: e.target.value })} />
                <input type="number" min="1" max="99" required value={weight}
                  aria-label={(zh ? "权重 " : "Weight ") + (i + 1)}
                  onChange={e => update({ weight: e.target.value })} />
                <small>{valid ? +(weights[i] / total * 100).toFixed(1) + "%" : "–"}</small>
                <button type="button" disabled={rows.length === 2} aria-label={(zh ? "移除 " : "Remove ") + (i + 1)}
                  onClick={() => edit(rows.filter((_, j) => i !== j))}><X size={16} /></button>
              </div>
            );
          })}
          <button type="button" className="wheel-more" disabled={rows.length === colors.length}
            onClick={() => edit([...rows, { name: "", weight: "1" }])}>
            <Plus size={15} /> {zh ? "加一个选项" : "Add option"}
          </button>
        </fieldset>
      </div>
      <output className="wheel-output" role="status">
        {result !== null ? <strong>{rows[result].name.trim()} · {+(weights[result] / total * 100).toFixed(1)}%</strong> :
          (zh ? "填 2–8 个选项，权重为 1–99 的整数。数字越大，越容易抽中。" : "Add 2–8 options. Higher weights (1–99) have better odds.")}
      </output>
      <button className="btn-primary" disabled={!valid || spinning}>
        <RotateCw size={16} />{spinning ? (zh ? "转着呢…" : "Spinning…") : (zh ? "转一下" : "Spin")}
      </button>
      <fieldset className="wheel-templates" disabled={spinning}>
        <legend>{zh ? "本机模板" : "Saved wheels"}</legend>
        <div className="input-row">
          {templates.length > 0 && <label className="daily-field">
            {zh ? "使用模板" : "Use a template"}
            <select value={selected} onChange={event => loadTemplate(event.target.value)}>
              <option value="">{zh ? "用当前选项新建" : "New from current options"}</option>
              {templates.map(item => <option key={item.title} value={item.title}>{item.title}</option>)}
            </select>
          </label>}
          <label>
            {zh ? "模板名称" : "Template name"}
            <input maxLength={36} value={title} placeholder={zh ? "例如，周五聚餐" : "Friday lunch"}
              onChange={event => { setTitle(event.target.value); setMessage(""); }}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  saveTemplate(false);
                }
              }} />
          </label>
        </div>
        <div className="choice-row">
          <button type="button" disabled={!cleanTitle || !valid || duplicate} onClick={() => saveTemplate(false)}>
            {selected && selected === cleanTitle ? (zh ? "更新模板" : "Update") : (zh ? "保存模板" : "Save template")}
          </button>
          {selected && <button type="button" disabled={!cleanTitle || duplicate || cleanTitle === selected || !valid}
            onClick={() => saveTemplate(true)}>{zh ? "重命名" : "Rename"}</button>}
          <button type="button" disabled={!valid} aria-expanded={preview} onClick={() => {
            setPreview(!preview);
            setMessage("");
          }}>{preview ? (zh ? "收起预览" : "Close preview") : (zh ? "分享预览" : "Preview sharing")}</button>
        </div>
        {preview && <div className="wheel-preview">
          <p className="tool-hint">{zh ? "仅分享下方选项和权重，不含模板名称与抽取结果。"
            : "Only the options and weights below are shared. The title and results stay private."}</p>
          <pre>{shareText}</pre>
          <div className="choice-row">
            <button type="button" onClick={() => share(true)}>{zh ? "复制选项和权重" : "Copy options and weights"}</button>
            {navigator.share && <button type="button" onClick={() => share(false)}>{zh ? "分享" : "Share"}</button>}
          </div>
        </div>}
        {!persisted && <p className="tool-hint" role="alert">
          {zh ? "浏览器无法保存模板，关闭转盘后本次更改会丢失。"
            : "Browser storage is unavailable. Closing the wheel will lose these changes."}
        </p>}
        <p className="tool-hint" role="status">
          {duplicate ? (zh ? "已有同名模板，请换个名字。" : "That name is already in use.")
            : message === "saved" ? persisted && (zh ? "模板已保存到本机。" : "Template saved on this device.")
            : message === "renamed" ? persisted && (zh ? "已重命名，选项未改动。" : "Renamed. Saved options unchanged.")
            : message}
        </p>
      </fieldset>
    </form>
  );
}

const drinks = {
  zh: {
    kinds: ["随意", "奶茶", "咖啡", "果茶", "其他饮料"],
    lists: [
      ["茉莉鲜奶茶", "芋泥波波", "烤乌龙奶茶", "珍珠奶茶", "桂花酒酿奶茶"],
      ["燕麦拿铁", "美式咖啡", "生椰拿铁", "焦糖玛奇朵", "抹茶拿铁"],
      ["百香双响炮", "葡萄乌龙", "手打柠檬茶", "桃桃四季春", "鲜橙绿茶"],
      ["青柠苏打", "柚子气泡水", "酸梅汤", "草莓酸奶", "海盐可可"],
    ],
    sugars: ["不额外加糖", "三分糖", "半糖", "七分糖", "正常糖"],
    temp: ["去冰", "少冰", "正常冰"],
  },
  en: {
    kinds: ["Any", "Milk tea", "Coffee", "Fruit tea", "Others"],
    lists: [
      ["Jasmine milk tea", "Taro boba", "Roasted oolong milk tea", "Pearl milk tea", "Osmanthus milk tea"],
      ["Oat latte", "Americano", "Coconut latte", "Caramel macchiato", "Matcha latte"],
      ["Passion fruit tea", "Grape oolong", "Lemon tea", "Peach oolong", "Orange green tea"],
      ["Lime soda", "Yuzu fizz", "Plum punch", "Strawberry yogurt", "Sea salt cocoa"],
    ],
    sugars: ["No added sugar", "30% sugar", "Half sugar", "70% sugar", "Full sugar"],
    temp: ["No ice", "Light ice", "Regular ice"],
  },
};

export function Drink({ language }) {
  const t = drinks[language];
  const [category, setCategory] = useState(0);
  const [order, setOrder] = useState(null);
  function pick(next) {
    const pool = next ? t.lists[next - 1] : t.lists.flat();
    setOrder({
      name: choose(pool.filter((name) => name !== order?.name)),
      sugar: choose(t.sugars),
      temp: choose(t.temp),
    });
  }
  return (
    <div className="tool-stack">
      <div className="choice-row">
        {t.kinds.map((label, i) =>
          <button key={label} aria-pressed={i === category} onClick={() => { setCategory(i); pick(i); }}>
            {label}
          </button>
        )}
      </div>
      <div className="drink-order" role="status">
        <ToolArt id="drink" />
        <strong>{order?.name || (language === "zh" ? "今天喝点什么？" : "What’s on tap?")}</strong>
        <p>{order ? order.sugar + " · " + order.temp : (language === "zh" ? "甜度和冰量也一起抽" : "Includes sweetness and ice")}</p>
      </div>
      <button className="btn-primary" onClick={() => pick(category)}>
        {language === "zh" ? (order ? "换一杯" : "抽一杯") : (order ? "Another drink" : "Pick a drink")}
      </button>
    </div>
  );
}

import { useEffect, useState } from "react";
import "./daily-extras.css";

// Both built-in menus list the same dishes in matching order. Canonical names
// keep the price, flavour and recent picks consistent across language changes.
export function indexDishes(zh, en) {
  const dishes = new Map();
  zh.forEach((name, i) => {
    const cost = /牛排|煎三文鱼|蒸鲈鱼|蒸鲳鱼|酸菜鱼|水煮鱼|香辣[虾蟹]|牛蛙|烤鱼|烤串|烧烤|火锅|串串香|披萨|羊肉汤/.test(name) ? 60
      : /粥|炒饭|家常面|番茄鸡蛋面|拌面|热干面|凉皮|刀削面|米线|米粉|酸辣粉|小面|担担面|生煎包|锅贴|煎饺|韭菜盒子|灌饼|^肉夹馍|凉拌|黄瓜|青菜|生菜|时蔬|麦片|味噌汤|豆腐脑|烤冷面/.test(name) ? 15
      : 30;
    const taste = /辣|螺蛳粉|重庆|担担|宫保|回锅|水煮鱼|酸菜鱼|干锅|麻婆|冒菜|串串香|油泼|泡菜/.test(name) ? "spicy"
      : /糖醋|番茄|茄汁|西红柿|鱼香/.test(name) ? "tangy"
      : /清|粥|时蔬|凉拌|黄瓜|青菜|生菜|西兰花|空心菜|蘑菇汤|银耳汤|蛋花汤|沙拉|水果|寿司|蒸|味噌|麦片/.test(name) ? "light"
      : "savory";
    // Search both names, including common ingredient groups not in the title.
    let keywords = (name + " " + en[i]).toLowerCase();
    if (taste === "spicy") keywords += " 辣 spicy";
    if (/鱼(?!香)|鲈|鲳|虾|蟹|鱿|寿司|蚝油/.test(name)) keywords += " 海鲜 水产 seafood";
    if (/猪|排骨|肉夹馍|里脊|狮子头|肉丝|梅菜扣肉|培根|叉烧|瘦肉|卤肉|回锅肉/.test(name)) keywords += " 猪肉 pork";
    if (/牛(?!奶|蛙)/.test(name)) keywords += " 牛肉 beef";
    if (/鸡丁|鸡腿|鸡排|鸡翅|滑鸡|炸鸡|烤鸡|海南鸡|黄焖鸡|辣子鸡|亲子丼/.test(name)) keywords += " 鸡肉 chicken";
    if (/亲子丼|蛋/.test(name)) keywords += " 鸡蛋 egg";
    const info = { name, cost, taste, keywords };
    dishes.set(name, info);
    dishes.set(en[i].toLowerCase(), info);
  });
  return dishes;
}

const threeDays = 72 * 60 * 60 * 1000;
const dinnerDefaults = { budget: "", taste: "", avoid: "", skipRecent: true };
const flavors = { light: ["清淡", "Light"], spicy: ["香辣", "Spicy"], tangy: ["酸甜", "Tangy"], savory: ["咸香", "Savory"] };
const flavorOptions = (zh) => Object.entries(flavors).map(([id, labels]) => [id, labels[zh ? 0 : 1]]);

export function validMenu(menu) {
  return Array.isArray(menu?.removed) && menu.removed.every(key => typeof key === "string") &&
    Array.isArray(menu.added) && menu.added.every(item =>
      typeof item?.name === "string" && item.name.trim() &&
      (item.cost === null || (Number.isFinite(item.cost) && item.cost >= 0)) &&
      (item.taste === "" || Object.hasOwn(flavors, item.taste)));
}

export function buildMenu(defaults, dishes, menu) {
  const items = new Map();
  for (const { name, cost, taste } of menu.added) {
    const key = name.toLowerCase();
    const original = dishes.get(key);
    items.set(original?.name ?? key, {
      name, cost, taste, custom: true, keywords: original?.keywords ?? key,
    });
  }
  const removed = new Set(menu.removed);
  for (const name of defaults) {
    const dish = dishes.get(name.toLowerCase());
    if (!items.has(dish.name) && !removed.has(dish.name)) items.set(dish.name, { ...dish, name });
  }
  return [...items].map(([key, item]) => ({ ...item, key }));
}

export function useDinnerFilters({ active, menuItems, history, setHistory }) {
  const [filters, setFilters] = useState(dinnerDefaults);
  useEffect(() => {
    if (!history.length) return;
    const delay = Math.min(...history.map(({ time }) => time)) + threeDays - Date.now();
    const timer = setTimeout(() => {
      setHistory((recent) => recent.filter(({ time }) => time > Date.now() - threeDays));
    }, Math.max(0, delay));
    return () => clearTimeout(timer);
  }, [history, setHistory]);

  const recent = new Set(history.map(({ key }) => key));
  const avoid = filters.avoid.toLowerCase().split(/[,，、;；]+/).map(s => s.trim()).filter(Boolean);
  const missing = [];
  const choices = active ? menuItems.filter((dish) => {
    if (filters.skipRecent && recent.has(dish.key)) return false;
    if (avoid.some((term) => dish.keywords.includes(term))) return false;
    if (filters.budget && dish.cost > Number(filters.budget)) return false;
    if (filters.taste && dish.taste && dish.taste !== filters.taste) return false;
    if ((filters.budget && dish.cost === null) || (filters.taste && !dish.taste)) {
      missing.push(dish.name);
      return false;
    }
    return true;
  }) : [];

  function remember({ key }) {
    setHistory((prev) => [...prev.filter((entry) => entry.key !== key), { key, time: Date.now() }]);
  }

  return { choices, missing, filters, setFilters, remember };
}

function PickField({ title, options, value, onChange }) {
  return (
    <label className="daily-field">
      <span>{title}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  );
}

export function DishFields({ language, priceInput, price, setPrice, taste, setTaste }) {
  const zh = language === "zh";
  return (
    <div className="grid grid-cols-2 gap-3 mt-3">
      <label className="daily-field">
        <span>{zh ? "人均价格（可选）" : "Price (optional)"}</span>
        <input ref={priceInput} type="number" min="0" step="0.01" inputMode="decimal" placeholder="¥" value={price}
          onChange={e => setPrice(e.target.value)} />
      </label>
      <PickField title={zh ? "菜品口味（可选）" : "Flavor (optional)"} value={taste} onChange={setTaste}
        options={[["", zh ? "未标注" : "Unspecified"], ...flavorOptions(zh)]} />
    </div>
  );
}

export function DinnerFilters({ language, filters, count, missing, disabled, onChange, onEdit }) {
  const zh = language === "zh";
  const any = ["", zh ? "不限" : "Any"];
  return (
    <fieldset className="daily-filters" disabled={disabled}>
      <PickField
        title={zh ? "人均预算" : "Per person"}
        options={[any, ["15", "≤ ¥15"], ["30", "≤ ¥30"]]}
        value={filters.budget}
        onChange={(budget) => onChange({ ...filters, budget })}
      />
      <PickField
        title={zh ? "口味" : "Flavor"}
        options={[any, ...flavorOptions(zh)]}
        value={filters.taste}
        onChange={(taste) => onChange({ ...filters, taste })}
      />
      <label className="daily-field daily-avoid">
        <span>{zh ? "忌口关键词" : "Skip keywords"}</span>
        <input value={filters.avoid} placeholder={zh ? "海鲜、牛肉" : "Seafood, beef"} maxLength={100}
          onChange={(e) => onChange({ ...filters, avoid: e.target.value })} />
      </label>
      <div className="daily-options">
        <label>
          <input type="checkbox" checked={filters.skipRecent}
            onChange={(e) => onChange({ ...filters, skipRecent: e.target.checked })} />
          {zh ? "近三天不重复" : "Skip last 72h"}
        </label>
        <span role="status">{zh ? `可抽 ${count} 道` : `${count} left`}</span>
      </div>
      {!count && (
        <p className="daily-empty">
          {missing.length ? <>
            {zh ? "这些菜缺少所选的价格或口味，点击补充" : "Add missing prices or flavors"}
            {missing.map(name => <button key={name} type="button" onClick={() => onEdit(name)}>{name}</button>)}
          </> : zh ? "没有可抽的菜，试试放宽筛选条件。" : "No matches. Try fewer filters."}
          <button type="button" onClick={() => onChange({ ...dinnerDefaults, skipRecent: false })}>
            {zh ? "清除筛选" : "Clear filters"}
          </button>
        </p>
      )}
      <p className="daily-caption">
        {zh
          ? "内置菜价格和口味为估计值。自加菜可点菜名补充信息。忌口按关键词匹配，过敏请另核对食材。"
          : "Built-in prices and flavors are estimates. Tap a custom dish to edit it. Keyword filters can miss ingredients."}
      </p>
    </fieldset>
  );
}

// Estimated spend per person for an activity, not a ticket or merchant price.
const dateIdeas = {
  商场: [0, "in"], 公园: [0, "out"], 书店: [0, "in"], 电影院: [45, "in"],
  咖啡馆: [35, "in"], 美术馆: [50, "in"], 夜市: [40, "out"], 餐厅: [100, "in"],
  酒吧: [80, "out"], 水族馆: [150, "in"], 市集: [30, "out"], 观景台: [0, "out"],
  游戏厅: [50, "in"],
};

export function filterDates(categories, { budget, venue }) {
  return categories.filter(({ keywords }) => {
    const [cost, setting] = dateIdeas[keywords] ?? [];
    return (!venue || venue === setting) && (!budget || cost <= Number(budget));
  });
}

export function DateFilters({ language, filters, disabled, onChange }) {
  const zh = language === "zh";
  const any = ["", zh ? "不限" : "Any"];
  return (
    <fieldset className="daily-filters date-filters" disabled={disabled}>
      <PickField
        title={zh ? "人均预算" : "Per person"}
        options={[any, ["0", zh ? "免费" : "Free"], ["50", "≤ ¥50"], ["100", "≤ ¥100"]]}
        value={filters.budget}
        onChange={(budget) => onChange({ ...filters, budget })}
      />
      <PickField
        title={zh ? "约会环境" : "Setting"}
        options={[any, ["in", zh ? "室内" : "Indoor"], ["out", zh ? "户外" : "Outdoor"]]}
        value={filters.venue}
        onChange={(venue) => onChange({ ...filters, venue })}
      />
      <PickField
        title={zh ? "搜索半径" : "Radius"}
        options={["1", "3", "5", "10", "25", "50"].map(n => [n, n + " km"])}
        value={filters.radius}
        onChange={(radius) => onChange({ ...filters, radius })}
      />
      <p className="daily-caption">
        {zh ? "按活动类型估计开销和环境，实际票价与场地请再确认。"
          : "Budget and setting are estimated by activity. Check each venue before going."}
      </p>
    </fieldset>
  );
}

export function HalfDay({ language, pick, place, resultText }) {
  const zh = language === "zh";
  const [cost, setting] = dateIdeas[pick.keywords];
  const outdoors = setting === "out";
  const evening = ["夜市", "酒吧", "观景台", "餐厅"].includes(pick.keywords);
  const times = evening ? ["16:30", "17:30", "20:00"] : ["13:30", "14:30", "17:00"];
  const intro = outdoors
    ? (zh ? "先走一段小街，各拍一张喜欢的风景" : "Stroll the side streets and take a favorite photo each")
    : (zh ? "在附近商场碰头，给对方选件只看不买的礼物" : "Meet at a mall and window-shop for imaginary gifts");
  const finish = outdoors
    ? (zh ? "到附近的广场坐坐，交换今天拍的照片" : "Rest at a nearby square and swap photos")
    : (zh ? "逛逛附近的书店，互相推荐一本书" : "Browse a nearby bookstore and trade book picks");
  return (
    <div className="half-day" role="status">
      <div className="daily-options">
        <strong>{zh ? "半日路线建议" : "Half-day idea"}</strong>
        <span>{zh ? `约 ¥${cost} / 人` : `~¥${cost} each`}</span>
      </div>
      <ol>
        {[intro, resultText, pick.keywords === "书店" ? (zh ? "到休息区坐坐，读给对方一小段" : "Find a seat and read a passage aloud") : finish].map((item, i) => (
          <li key={times[i]}>
            <time>{times[i]}</time>
            <div>
              {item}
              {i === 1 && place && <small>{zh ? "高德候选 · " : "Amap option · "}{place.name}</small>}
            </div>
          </li>
        ))}
      </ol>
      <p className="daily-caption">
        {zh ? "路线按活动类型编排，下面单独列出地图搜索结果。" : "This is a suggested itinerary. Map results are listed separately below."}
      </p>
    </div>
  );
}

export function forecastDays(daily) {
  if (!Array.isArray(daily?.time)) return [];
  return daily.time.slice(1, 4).map((date, i) => ({
    date,
    low: daily.temperature_2m_min?.[i + 1],
    high: daily.temperature_2m_max?.[i + 1],
    code: daily.weather_code?.[i + 1],
  })).filter(day => day.date && Number.isFinite(day.low) && Number.isFinite(day.high));
}

export function Forecast({ language, days, themeForCode }) {
  return (
    <section className="weather-next">
      <h3>{language === "zh" ? "未来三天" : "Next three days"}</h3>
      {days.length > 0 ? (
        <div>
          {days.map(({ date, low, high, code }) => {
            const theme = themeForCode(code);
            return (
              <div key={date}>
                <time dateTime={date}>{date.slice(5).replace("-", "/")}</time>
                <span aria-hidden="true">{theme.icon}</span>
                <span>{theme.label[language]}</span>
                <strong>{Math.round(low)}–{Math.round(high)}°C</strong>
              </div>
            );
          })}
        </div>
      ) : <p className="daily-caption">{language === "zh" ? "暂时没有预报，稍后再试。" : "Forecast unavailable. Try again later."}</p>}
    </section>
  );
}

export function OutfitSketch({ language, style, gender, wants, weather, temperature }) {
  const zh = language === "zh";
  const rain = ["rain", "drizzle", "thunder"].includes(weather);
  const cold = temperature < 12 || weather === "snow";
  const warm = temperature >= 24;
  const top = wants.findLast(item => ["tee", "shirt", "knit", "hoodie", "jacket", "dress"].includes(item))
    ?? (cold || rain ? "jacket" : style === "commute" ? "shirt" : warm ? "tee" : "knit");
  const bottom = wants.findLast(item => ["skirt", "trousers", "shorts"].includes(item))
    ?? (cold ? "trousers" : style === "date" && gender === "female" ? "skirt" : warm ? "shorts" : "trousers");
  const color = { commute: "#9ec5c3", casual: "#efac75", sport: "#9fbbf4", date: "#f3a49b", home: "#f1d379" }[style];
  const longSleeve = !["tee", "dress"].includes(top);
  const shoe = style === "sport" || wants.includes("sneakers") ? "#fff9e6" : "#be825f";
  const short = bottom === "shorts";
  const caption = rain ? (zh ? "带把伞出门" : "Pack an umbrella")
    : cold ? (zh ? "围巾也带上" : "Bring a scarf")
    : warm ? (zh ? "戴上遮阳帽" : "Take a sun hat")
    : (zh ? "穿搭草图" : "Outfit sketch");

  return (
    <figure className="lookbook">
      <svg viewBox="0 0 222 108" width="222" height="108" aria-hidden="true"
        fill="none" stroke="#43342e" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
        <ellipse fill="#d2a86e" opacity=".22" stroke="none" cx="111" cy="97" rx="98" ry="5" />
        <g transform="rotate(6 128 52)">
          {top === "dress" ? (
            <path fill="#dfb98a" d="M99 47q26 6 49 0l4 36q-23 8-58-1ZM110 47v-8c0-29 25-29 25 0v10"/>
          ) : bottom === "skirt" ? (
            <path fill="#d6a67d" d="m108 22 34 1 12 53q-22 8-57-1Zm9 12-5 39m20-38 4 41"/>
          ) : (
            <path fill="#829ab7" d={short
              ? "m106 22 38 0 6 41-21 1-5-19-4 19-19-2Z"
              : "m106 13 36 0 7 76-20 1-6-48-3 49-21-2Z"} />
          )}
          {top !== "dress" && <path d={short || bottom === "skirt" ? "M107 30h35" : "M106 21h36m-26 1q0 11-11 11m26-11q0 11 11 11"}/>}
        </g>
        <g transform="rotate(-7 50 54)">
          <path d="M46 13c0-10 16-9 12 1l-5 5v5m-19 6 19-7 18 8" />
          <path fill={color} d={longSleeve
            ? "m40 24-18 8-13 39 16 6 10-25-3 33 43 0-2-32 8 23 16-6-12-39-19-7q-10 11-26 0Z"
            : "m40 24-16 7-14 18 16 9 7-8-3 30 45 1-2-31 8 8 14-9-13-18-17-7q-10 11-25 0Z"} />
          {top === "dress" && <path fill={color} d="m33 52-11 40q31 6 62 0L73 52Zm9 14-2 17m22-18 2 19"/>}
          {(top === "shirt" || top === "jacket") && (
            <path fill="#fffaeb" d="m39 23 14 8-11 11-9-15Zm26 0-12 8 9 11 9-15ZM53 32v52M60 49h9v10h-9Z"/>
          )}
          {top === "hoodie" && <path fill="#fff3da" d="M53 32c-39-7-8-27 0-16 19-12 31 13 0 16Zm-5 1v13m11-13v16M41 62h24l5 14H36Z"/>}
          {["tee", "knit"].includes(top) && <path stroke="#fff6dc" strokeWidth="4" d="M37 56h32m-32 9h32" />}
        </g>
        <g transform="rotate(-8 186 80)">
          <path fill={shoe} d="M172 62q12 12 20 1l19 15-1 11h-44Z" />
          <path d="M166 82h44m-14-14-6 6m11-2-6 6" />
        </g>
        {rain ? (
          <path fill="#ffbd64" d="M154 34c4-32 50-32 56 0q-9-6-20 0-9-7-17 0-10-7-19 0Zm28-3v17c0 10-12 10-12 0m12-43v5" />
        ) : cold ? (
          <path fill="#ee9562" d="m164 19 32 9 4 24-14-2-2-16-9 18-10-4 7-16-11-3Zm12 2 5 13m10-8 3 14" />
        ) : warm ? (
          <path fill="#ffcf7b" d="M155 38q12-4 14-18 10-16 24 0l8 14q8 0 11 8-32 8-57-4Zm12-10 31 3" />
        ) : (
          <path fill="#ffd777" d="M181 10q2 18 17 18-14 1-17 19-2-17-17-19 15-1 17-18Z" />
        )}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

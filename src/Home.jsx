import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight, Briefcase, ChevronDown, Cloud, Dices, Github, Globe2, LayoutGrid,
  Moon, Smile, Sparkles, Star, Sun, Waypoints, X,
} from "lucide-react";
import ToolArt from "./ToolArt";
import cat from "./cat.svg";
import { NapCat } from "./Companion";
import Extras from "./Extras";

const tools = [
  { id: "dinner", category: "decide", color: "#ffe6d0" },
  { id: "wheel", category: "decide", color: "#e1edfa" },
  { id: "fish", category: "relax", color: "#ffefbd" },
  { id: "pay", category: "work", color: "#fce0e3" },
  { id: "countdown", category: "work", color: "#def1e5" },
  { id: "shred", category: "relax", color: "#ebe4fa" },
  { id: "buy", category: "decide", color: "#e1edfa" },
  { id: "drink", category: "decide", color: "#ffe2d5" },
  { id: "coin", category: "decide", color: "#fff0ca" },
  { id: "date", category: "decide", color: "#fce0e3" },
  { id: "fortune", category: "daily", color: "#ebe4fa" },
  { id: "outfit", category: "daily", color: "#def1e5" },
  { id: "bubbles", category: "relax", color: "#dff0f4" },
  { id: "noise", category: "relax", color: "#fff0ca" },
  { id: "party", category: "relax", color: "#fce0e3" },
  { id: "persona", category: "daily", color: "#ffe2d5" },
  { id: "excuse", category: "work", color: "#dff0f4" },
  { id: "bin", category: "relax", color: "#def1e5" },
];

const filters = { all: LayoutGrid, decide: Waypoints, work: Briefcase, relax: Smile, daily: Sparkles, saved: Star };
const shortFilters = {
  zh: { all: "全部", decide: "决定", work: "摸鱼", relax: "放松", daily: "今日" },
  en: { all: "All", decide: "Pick", work: "Work", relax: "Chill", daily: "Daily" },
};
const themes = { warm: Sun, cool: Cloud, dark: Moon };

export function usePreference(name, fallback, isValid) {
  const key = `just-like-this:${name}`;
  const [persisted, setPersisted] = useState(true);
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return isValid(saved) ? saved : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setPersisted(true);
    } catch {
      // In private browsing, keep the selection for this session.
      setPersisted(false);
    }
  }, [key, value]);

  return [value, setValue, persisted];
}

function Preference({ icon: Icon, label, value, options, onChange }) {
  return (
    <label className="preference">
      <Icon size={18} aria-hidden="true" />
      <span>{options[value]}</span>
      <ChevronDown size={14} aria-hidden="true" />
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(options).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  );
}

function ToolDialog({ id, t, onClose, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const { title, desc } = t.tools[id];
  return (
    <dialog
      ref={ref}
      className={id === "outfit" ? "tool-dialog tool-dialog--outfit" : "tool-dialog"}
      aria-labelledby="tool-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="dialog-heading">
        <ToolArt id={id} />
        <div>
          <h2 id="tool-title">{title}</h2>
          <p>{desc}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t.close}>
          <X size={20} />
        </button>
      </header>
      <div className="dialog-content">{children}</div>
    </dialog>
  );
}

export default function Home({ t, language, setLanguage, theme, setTheme, activeTool, setActiveTool, companion, children }) {
  const [filter, setFilter] = useState("all");
  const [favorites, setFavorites] = usePreference("favorites", [], Array.isArray);
  const visible = tools.filter(({ id, category }) =>
    filter === "saved" ? favorites.includes(id) : filter === "all" || category === filter
  );

  function toggleFavorite(id) {
    setFavorites((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }

  function surprise() {
    const pool = visible.length ? visible : tools;
    setActiveTool(pool[Math.floor(Math.random() * pool.length)].id);
  }

  return (
    <div className="home">
      <header className="masthead">
        <button type="button" className="wordmark" onClick={() => setFilter("all")}>
          <img src={cat} alt="" width="43" height="38" />
          {t.appName}
        </button>
        <div className="preferences">
          <Preference
            icon={Globe2}
            label={t.nav.settings}
            value={language}
            options={{ zh: "中文", en: "English" }}
            onChange={setLanguage}
          />
          <Preference
            icon={themes[theme]}
            label={t.nav.theme}
            value={theme}
            options={{ warm: t.nav.warm, cool: t.nav.cool, dark: t.nav.dark }}
            onChange={setTheme}
          />
          <Extras language={language} openTool={setActiveTool} />
        </div>
      </header>

      <main>
        <section className="welcome">
          <div className="welcome-copy">
            <h1>
              {t.hero.title}
              <span>{t.hero.highlight}
                <svg viewBox="0 0 240 18" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 14Q86-3 229 7L174 8Q91 6 28 16" stroke="currentColor" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <i aria-hidden="true" />
            </h1>
            <p>{t.hero.subtitle}</p>
            <button type="button" className="surprise" onClick={surprise}>
              <Dices size={21} strokeWidth={2.15} />
              {t.hero.random}
            </button>
          </div>
          <NapCat language={language} companion={companion} />
        </section>

        <nav className="filters" aria-label={t.grid.label}>
          {Object.entries(filters).map(([key, Icon]) => (
            <button
              type="button"
              key={key}
              aria-pressed={filter === key}
              aria-label={t.grid[key]}
              onClick={() => setFilter(key)}
              className={key === "saved" ? "filter filter--saved" : "filter"}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="full-filter">{t.grid[key]}</span>
              {key !== "saved" && <span className="short-filter">{shortFilters[language][key]}</span>}
            </button>
          ))}
        </nav>

        <section className="tools" aria-label={t.grid[filter]}>
          {visible.map(({ id, color }) => {
            const { title, desc } = t.tools[id];
            const saved = favorites.includes(id);
            const action = `${saved ? t.grid.unsave : t.grid.save} ${title}`;
            return (
              <article key={id} className="tool-card" data-tool={id} style={{ "--paper": color }}>
                <button type="button" className="open-tool" onClick={() => setActiveTool(id)}>
                  <span className="tool-name">{title}</span>
                  <span className="tool-description">{desc}</span>
                  <span className="tool-arrow"><ArrowRight size={19} strokeWidth={2.2} /></span>
                  <ToolArt id={id} />
                </button>
                <button
                  type="button"
                  className="save-tool"
                  title={action}
                  aria-label={action}
                  aria-pressed={saved}
                  onClick={() => toggleFavorite(id)}
                >
                  <Star size={20} strokeWidth={1.8} />
                </button>
              </article>
            );
          })}
          {!visible.length && (
            <div className="no-favorites">
              <Star size={32} />
              <p>{t.grid.empty}</p>
              <button type="button" className="btn-ghost" onClick={() => setFilter("all")}>
                {t.grid.showAll}<ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <span>{t.footer.copyright}</span>
        <span>{t.footer.tagline}</span>
        <a href="https://github.com/dandan1232/Just-Like-This" target="_blank" rel="noreferrer">
          <Github size={16} />{t.footer.contact}
        </a>
      </footer>

      {activeTool && (
        <ToolDialog id={activeTool} t={t} onClose={() => setActiveTool(null)}>
          {children}
        </ToolDialog>
      )}
    </div>
  );
}

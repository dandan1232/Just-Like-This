import { useEffect, useRef, useState } from "react";
import { Gift, Monitor, Power, Sparkles, Trash2, X } from "lucide-react";
import "./extras.css";

function OfficeSheet({ zh, onClose }) {
  const ref = useRef(null);
  const title = zh ? "项目进度汇总表" : "Project overview";
  useEffect(() => {
    const sheet = ref.current;
    const previousTitle = document.title;
    document.title = title;
    window.dispatchEvent(new Event("jlt:hide"));
    sheet.showModal();
    return () => {
      sheet.close();
      document.title = previousTitle;
    };
  }, [title]);

  const headers = zh
    ? ["项目编号", "事项", "负责人", "计划工时", "实际工时", "完成进度", "状态"]
    : ["ID", "Task", "Owner", "Plan (h)", "Actual (h)", "Progress", "Status"];
  const tasks = zh
    ? ["需求整理", "原型评审", "数据校对", "排期确认", "文档交接", "联调测试", "上线检查", "问题复盘"]
    : ["Requirements", "Review", "Data checks", "Scheduling", "Handoff", "Integration", "Launch", "Retrospective"];
  const names = zh ? ["小林", "小周", "小陈", "小杨"] : ["Lin", "Zhou", "Chen", "Yang"];
  return (
    <dialog ref={ref} className="office-sheet" aria-label={title} onCancel={onClose}>
      <header>
        <b>{title}.xlsx</b>
        <button type="button" onClick={onClose} aria-label={zh ? "返回" : "Return"}><X size={20} /></button>
      </header>
      <div>{zh ? "文件　 开始　 插入　 页面布局　 公式　 数据　 审阅　 视图" :
        "File　 Home　 Insert　 Page Layout　 Formulas　 Data　 Review　 View"}</div>
      <table>
        <thead><tr><th />{"ABCDEFG".split("").map((col) => <th key={col}>{col}</th>)}</tr></thead>
        <tbody>
          <tr><th>1</th>{headers.map((s) => <td key={s}>{s}</td>)}</tr>
          {Array.from({ length: 45 }, (_, i) => {
            const hours = 8 + (i * 7) % 22;
            const actual = i % 3 ? hours - (i * 5) % 8 : hours;
            const done = actual === hours;
            const status = done ? (zh ? "已完成" : "Complete") : (zh ? "进行中" : "In progress");
            return (
              <tr key={i}>
                <th>{i + 2}</th>
                <td>PR-{1201 + i}</td><td>{tasks[i % tasks.length]}</td>
                <td>{names[i % names.length]}</td><td>{hours}</td><td>{actual}</td>
                <td>{Math.round(100 * actual / hours)}%</td><td>{status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </dialog>
  );
}

export default function Extras({ language, openTool }) {
  const [sheet, setSheet] = useState(false);
  const [reboot, setReboot] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  const zh = language === "zh";
  const label = zh ? "隐藏彩蛋" : "Easter eggs";
  useEffect(() => {
    function shortcut(event) {
      if (event.key === "F8" && !event.repeat && !event.isComposing) {
        event.preventDefault();
        menu.current.open = false;
        setSheet((value) => !value);
      } else if (event.key === "Escape" && menu.current.open) {
        menu.current.open = false;
        trigger.current.focus();
      }
    }
    function closeOutside(event) {
      if (!menu.current.contains(event.target)) menu.current.open = false;
    }
    window.addEventListener("keydown", shortcut);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      window.removeEventListener("keydown", shortcut);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);
  function show(id) {
    menu.current.open = false;
    trigger.current.focus();
    if (id === "office") setSheet(true);
    else openTool(id);
  }
  return (
    <>
      <details ref={menu} className="egg-menu" onToggle={() => setReboot(false)}>
        <summary ref={trigger} title={label} aria-label={label}><Gift size={18} /></summary>
        <div className="egg-list">
          <button onClick={() => show("office")}><Monitor size={17} />{zh ? "老板来了" : "Boss mode"}<kbd>F8</kbd></button>
          <button onClick={() => show("fortune")}><Sparkles size={17} />{zh ? "今日宜忌" : "Daily tips"}</button>
          <button onClick={() => show("bin")}><Trash2 size={17} />{zh ? "电子垃圾桶" : "Trash bin"}</button>
          <button onClick={() => setReboot(true)}><Power size={17} />{zh ? "人生重启" : "Reboot life"}</button>
          {reboot && <p role="status">{zh ? "重启失败，请先完成今天的工作。" : "Reboot failed. Finish today’s work first."}</p>}
        </div>
      </details>
      {sheet && <OfficeSheet zh={zh} onClose={() => setSheet(false)} />}
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { COMMAND_DEFS } from "./commands.ts";

function tokenize(input: string) {
  const re = /"([^"]*)"|'([^']*)'|[^\s]+/g;
  const out = [];
  let m;
  while ((m = re.exec(input)) !== null) out.push(m[1] ?? m[2] ?? m[0]);
  return out;
}

export default function Terminal({ api }: { api: any }) {
  const prompt = "visitor@portfolio:~$";

  const [lines, setLines] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef<any>(null);

  const outRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const initRef = useRef(false);

  const addLine = (line: any) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setLines((prev) => [...prev, { id, ...line }]);
  };

  const clear = () => setLines([]);

  const ctx = useMemo(() => {
    return {
      print: (text = "", tone = "default") => addLine({ type: "text", tone, text }),
      link: (label: string, url: string) => addLine({ type: "link", label, url }),
      clear,
      open: (url: string) => window.open(url, "_blank", "noopener,noreferrer"),
      setTheme: api.setTheme,
      toggleTheme: api.toggleTheme,
      getTheme: () => api.theme,
      startMatrix: api.startMatrix,
      listCommands: () =>
        COMMAND_DEFS
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(({ name, description, usage }) => ({ name, description, usage })),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.theme]);

  const commandMap = useMemo(() => {
    const map = new Map();
    for (const def of COMMAND_DEFS) {
      map.set(def.name.toLowerCase(), def);
      (def.aliases || []).forEach((a) => map.set(a.toLowerCase(), def));
    }
    return map;
  }, []);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    addLine({ type: "cmd", prompt: "jashkarangiya@MacBook-Pro ~ %", text: "whoami" });
    addLine({ type: "text", tone: "default", text: "Jash Karangiya" });

    addLine({ type: "cmd", prompt: "jashkarangiya@MacBook-Pro ~ %", text: "cat status.txt" });
    addLine({ type: "text", tone: "default", text: "Software Engineer @ Arizona State University\nBuilding full-stack systems and exploring AI.\nStatus: Website Coming Soon" });

    addLine({ type: "cmd", prompt: "jashkarangiya@MacBook-Pro ~ %", text: "./init_contact.sh" });
    addLine({ type: "link", label: "Email", url: "mailto:jash.karangiya@example.com" });
    addLine({ type: "link", label: "GitHub", url: "https://github.com/jashkarangiya" });
    addLine({ type: "link", label: "LinkedIn", url: "https://linkedin.com/in/jashkarangiya" });

    addLine({ type: "text", tone: "muted", text: "\nType `help` to see interactive commands." });

    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    const el = outRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [lines]);

  const run = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    addLine({ type: "cmd", prompt, text: trimmed });

    const parts = tokenize(trimmed);
    const cmd = (parts[0] || "").toLowerCase();
    const args = parts.slice(1);

    const def = commandMap.get(cmd);
    if (!def) {
      addLine({ type: "text", tone: "err", text: `zsh: command not found: ${cmd}` });
      return;
    }

    try {
      await def.run(ctx, args);
    } catch (e: any) {
      addLine({ type: "text", tone: "err", text: `error: ${e?.message || String(e)}` });
    }
  };

  const handleKeyDown = async (e: any) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
      e.preventDefault();
      clear();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = input;
      setInput("");
      setHistoryIndex(-1);
      if (cmd.trim()) setHistory((prev) => [...prev, cmd]);
      await run(cmd);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      if (historyIndex === -1) {
        const idx = history.length - 1;
        setHistoryIndex(idx);
        setInput(history[idx]);
      } else if (historyIndex > 0) {
        const idx = historyIndex - 1;
        setHistoryIndex(idx);
        setInput(history[idx]);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex < history.length - 1) {
        const idx = historyIndex + 1;
        setHistoryIndex(idx);
        setInput(history[idx]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const value = input.trim();
      if (!value) {
        ctx.print("Type `help` to list commands.", "muted");
        return;
      }
      if (value.includes(" ")) return;
      const candidates = Array.from(new Set(COMMAND_DEFS.map((d) => d.name)))
        .sort()
        .filter((name) => name.startsWith(value.toLowerCase()));

      if (candidates.length === 0) return;
      if (candidates.length === 1) {
        setInput(candidates[0] + " ");
      } else {
        ctx.print(candidates.join("   "), "muted");
      }
    }
  };

  const onBarPointerDown = (e: any) => {
    if (e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: pos.x,
      baseY: pos.y,
      pointerId: e.pointerId,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onBarPointerMove = (e: any) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPos({ x: dragRef.current.baseX + dx, y: dragRef.current.baseY + dy });
  };

  const onBarPointerUp = (e: any) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(dragRef.current.pointerId);
    } catch { }
    dragRef.current = null;
  };

  return (
    <div
      className="terminal-window"
      style={{ "--x": `${pos.x}px`, "--y": `${pos.y}px` } as CSSProperties}
      onMouseDown={() => inputRef.current?.focus()}
    >
      <div
        className="titlebar"
        onPointerDown={onBarPointerDown}
        onPointerMove={onBarPointerMove}
        onPointerUp={onBarPointerUp}
        onDoubleClick={() => setPos({ x: 0, y: 0 })}
        role="button"
        tabIndex={0}
      >
        <div className="traffic" aria-hidden="true">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <div className="title">portfolio — zsh</div>
        <button
          className="themeBtn"
          type="button"
          aria-label="Toggle theme"
          title="Toggle theme"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); api.toggleTheme(); }}
        >
          {api.theme === "dark" ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M12 2v2"></path>
              <path d="M12 20v2"></path>
              <path d="m4.93 4.93 1.41 1.41"></path>
              <path d="m17.66 17.66 1.41 1.41"></path>
              <path d="M2 12h2"></path>
              <path d="M20 12h2"></path>
              <path d="m6.34 17.66-1.41 1.41"></path>
              <path d="m19.07 4.93-1.41 1.41"></path>
            </svg>
          )}
        </button>
      </div>

      <div className="terminal-body">
        <div className="output" ref={outRef} aria-live="polite">
          {lines.map((l) => {
            if (l.type === "cmd") {
              return (
                <div key={l.id} className="line cmdline">
                  <span className="prompt">{l.prompt}</span>{" "}
                  <span className="cmdtext">{l.text}</span>
                </div>
              );
            }
            if (l.type === "link") {
              return (
                <div key={l.id} className="line">
                  <span className="tone-accent">{l.label}:</span>{" "}
                  <a href={l.url} target="_blank" rel="noreferrer">
                    {l.url}
                  </a>
                </div>
              );
            }
            return (
              <div key={l.id} className={`line tone-${l.tone || "default"}`}>
                {l.text}
              </div>
            );
          })}
        </div>

        <div className="inputRow">
          <span className="prompt">{prompt}</span>
          <input
            ref={inputRef}
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
          />
        </div>
      </div>
    </div>
  );
}

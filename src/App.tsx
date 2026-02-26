import { useEffect, useMemo, useState } from "react";
import Terminal from "./terminal/Terminal.tsx";
import MatrixOverlay from "./terminal/MatrixOverlay.tsx";
import TerminalWallpaper from "./terminal/TerminalWallpaper.tsx";
import "./index.css";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [matrixOn, setMatrixOn] = useState(false);

  const playToggleSound = (isLight: boolean) => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Classic computer terminal "square" wave
      osc.type = "square";

      if (isLight) {
        // Classic high-pitched retro double-blip
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.setValueAtTime(1760, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.02, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.02, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      } else {
        // Classic low-pitched mechanical chunk
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) { /* ignore audio initialization errors */ }
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const api = useMemo(() => {
    return {
      theme,
      setTheme,
      toggleTheme: () => setTheme((t) => {
        const next = t === "dark" ? "light" : "dark";
        playToggleSound(next === "light");
        return next;
      }),
      startMatrix: (ms = 6500) => {
        setMatrixOn(true);
        window.setTimeout(() => setMatrixOn(false), ms);
      },
    };
  }, [theme]);

  return (
    <div className="page">
      <div className="bg" aria-hidden="true" />
      <TerminalWallpaper theme={theme} density={20} />

      {matrixOn ? <MatrixOverlay /> : null}

      <Terminal api={api} />
      <div className="corner-hint" aria-hidden="true">
        Tip: type <span className="kbd">help</span>
        <span className="desktop-hint">
          {" "}· <span className="kbd">Tab</span> autocomplete · <span className="kbd">↑</span> history · <span className="kbd">Ctrl+L</span> clear
        </span>
      </div>
    </div>
  );
}

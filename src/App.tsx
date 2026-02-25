import { useEffect, useMemo, useState } from "react";
import Terminal from "./terminal/Terminal.tsx";
import MatrixOverlay from "./terminal/MatrixOverlay.tsx";
import "./index.css";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [matrixOn, setMatrixOn] = useState(false);
  const [bgColumns, setBgColumns] = useState<string[][]>([]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Generate background columns once
  useEffect(() => {
    const dataTokens = [
      "01101000 01101001",
      "import name from 'jashkarangiya'",
      "while(true) { build() }",
      "PORTFOLIO WEBSITE === COMING SOON",
      "0xA3F2C4",
      "system.out.println('jashkarangiya')",
      "def init_server():",
      "Waiting for connection...",
      "HTTP/1.1 200 OK",
      "TCP SYN ACK",
      "[OK] Dependencies installed",
      "portfolio_v1.0.0",
      "jashkarangiya.dev"
    ];

    // Create ~15 columns of data to scroll vertically
    const cols = Array.from({ length: 15 }).map(() => {
      // 40 random strings per column
      return Array.from({ length: 40 }).map(() =>
        dataTokens[Math.floor(Math.random() * dataTokens.length)]
      );
    });

    setBgColumns(cols);
  }, []);

  const api = useMemo(() => {
    return {
      theme,
      setTheme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      startMatrix: (ms = 6500) => {
        setMatrixOn(true);
        window.setTimeout(() => setMatrixOn(false), ms);
      },
    };
  }, [theme]);

  return (
    <div className="page">
      <div className="bg" aria-hidden="true" />

      {/* CS Background Data Matrix */}
      <div className="bg-container" aria-hidden="true">
        {bgColumns.map((col, colIdx) => (
          <div key={colIdx} className="bg-column">
            {col.map((str, strIdx) => (
              <span key={strIdx}>{str}</span>
            ))}
          </div>
        ))}
      </div>

      {matrixOn ? <MatrixOverlay /> : null}

      <Terminal api={api} />
      <div className="corner-hint" aria-hidden="true">
        Tip: type <span className="kbd">help</span> · <span className="kbd">Tab</span> autocomplete · <span className="kbd">↑</span> history · <span className="kbd">Ctrl+L</span> clear
      </div>
    </div>
  );
}

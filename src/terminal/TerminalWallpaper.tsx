import { useEffect, useRef } from "react";

const SNIPPETS = [
    "visitor@portfolio:~$ help",
    "visitor@portfolio:~$ website",
    "visitor@portfolio:~$ status",
    "git status",
    'git commit -m "ship"',
    "npm run build",
    "vite build",
    "pnpm i",
    "curl -I https://jashkarangiya.dev",
    "ssh deploy@server",
    "tail -f /var/log/system.log",
    "HTTP/1.1 200 OK",
    "compiling modules…",
    "bundling assets…",
    "✅ done",
];

const pick = (arr: string[]) => arr[(Math.random() * arr.length) | 0];

export default function TerminalWallpaper({ theme, density = 26 }: { theme: string, density?: number }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouseRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const reduceMotion =
            window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

        const canvas = canvasRef.current as HTMLCanvasElement;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let w = 0;
        let h = 0;
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        const resize = () => {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener("resize", resize);

        const onMove = (e: MouseEvent) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        // Lock terminal accent logs for high contrast
        const accent = theme === "light"
            ? { r: 37, g: 99, b: 235 }  // Blue darker contrast
            : { r: 56, g: 189, b: 248 }; // Blue neon contrast

        const makeLine = (y = Math.random() * (h + 200) - 100) => ({
            x: Math.random() * (w * 0.9) + w * 0.05,
            y,
            speed: 16 + Math.random() * 22,
            alpha: 0.15 + Math.random() * 0.20,
            text: pick(SNIPPETS),
        });

        const lines = Array.from({ length: density }, () => makeLine());

        let raf = 0;
        let last = performance.now();

        const draw = (t: number) => {
            const dt = Math.min(0.05, (t - last) / 1000);
            last = t;

            ctx.clearRect(0, 0, w, h);

            const mx = mouseRef.current.x - w / 2;
            const my = mouseRef.current.y - h / 2;
            const ox = mx * 0.012;
            const oy = my * 0.012;

            ctx.font =
                '12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
            ctx.textBaseline = "top";

            for (const ln of lines) {
                ln.y += ln.speed * dt;
                if (ln.y > h + 60) Object.assign(ln, makeLine(-60));

                ctx.fillStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${ln.alpha})`;
                ctx.fillText(ln.text, ln.x + ox, ln.y + oy);
            }

            raf = requestAnimationFrame(draw);
        };

        if (!reduceMotion) {
            raf = requestAnimationFrame(draw);
        } else {
            ctx.font =
                '12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
            ctx.textBaseline = "top";
            for (const ln of lines) {
                ctx.fillStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${ln.alpha})`;
                ctx.fillText(ln.text, ln.x, ln.y);
            }
        }

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onMove);
        };
    }, [theme, density]);

    return <canvas ref={canvasRef} className="term-wallpaper" aria-hidden="true" />;
}

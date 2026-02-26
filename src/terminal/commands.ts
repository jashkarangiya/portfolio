const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const COMMAND_DEFS = [
  {
    name: "help",
    aliases: ["?"],
    description: "Show available commands",
    usage: "help",
    run: (ctx: any) => {
      const cmds = ctx.listCommands();
      const max = Math.max(...cmds.map((c: any) => c.name.length));

      ctx.print("Available commands:", "accent");
      ctx.print("");

      for (const c of cmds) {
        const padded = c.name.padEnd(max + 2, " ");
        ctx.print(`${padded} ${c.description}`, "muted");
      }

      ctx.print("");
      ctx.print("Shortcuts:", "accent");
      ctx.print("  ↑/↓ history · Tab autocomplete · Ctrl/Cmd+L clear", "muted");
      ctx.print("Try: website, status, links, open github, theme toggle", "muted");
    },
  },

  {
    name: "website",
    aliases: ["comingsoon", "soon"],
    description: "Show launch message",
    usage: "website",
    run: (ctx: any) => {
      ctx.print("Website status: COMING SOON", "ok");
      ctx.print("Meanwhile you can:", "muted");
      ctx.print("  - run `links` for socials", "muted");
      ctx.print("  - run `about` for a quick intro", "muted");
      ctx.print("  - run `status` for build progress", "muted");
    },
  },

  {
    name: "status",
    description: "Show build progress",
    usage: "status",
    run: async (ctx: any) => {
      ctx.print("Checking pipeline…", "muted");
      await sleep(350);

      const bar = (filled: number, total: number) => "█".repeat(filled) + "░".repeat(total - filled);
      const pct = 72;

      ctx.print(`Build:   [${bar(8, 12)}] ${pct}%`, "ok");
      ctx.print("Deploy:  queued", "muted");
      ctx.print("ETA:     soon™", "muted");
      ctx.print("Note:    This is a temporary coming-soon stub. The real portfolio is under construction.", "warn");
    },
  },

  {
    name: "about",
    description: "Who is this? (edit this text)",
    usage: "about",
    run: (ctx: any) => {
      ctx.print("Hi. I'm Jash Karangiya.", "accent");
      ctx.print("I build full-stack web apps—frontend to backend—and I work with NLP and AI agents.", "muted");
      ctx.print("The agents do the heavy typing; I do the architecture, reviews, and shipping.", "muted");
      ctx.print("This page is just a terminal teaser while the actual portfolio is being built. Coming soon!", "warn");
      ctx.print("Type `links` to find me, or `open github` to jump straight in.", "muted");
    },
  },

  {
    name: "links",
    description: "Show social links",
    usage: "links",
    run: (ctx: any) => {
      ctx.print("Links:", "accent");

      ctx.link("GitHub", "https://github.com/jashkarangiya");
      ctx.link("LinkedIn", "https://linkedin.com/in/jash-karangiya");
      ctx.link("Email", "mailto:jkarangiya06@gmail.com");

      ctx.print("");
      ctx.print("Tip: use `open github` / `open linkedin` / `open email`", "muted");
    },
  },

  {
    name: "open",
    description: "Open a link (shortcut or URL)",
    usage: "open github | open https://example.com",
    run: (ctx: any, args: string[]) => {
      const target = (args[0] || "").toLowerCase();
      if (!target) {
        ctx.print("Usage: open github | open linkedin | open email | open https://…", "warn");
        return;
      }

      const map: Record<string, string> = {
        github: "https://github.com/jashkarangiya",
        linkedin: "https://linkedin.com/in/jash-karangiya",
        email: "mailto:jkarangiya06@gmail.com",
      };

      const url = map[target] || args[0];

      const normalized =
        url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:")
          ? url
          : `https://${url}`;

      ctx.open(normalized);
      ctx.print(`Opening: ${normalized}`, "muted");
    },
  },

  {
    name: "theme",
    description: "Set theme (dark/light/toggle)",
    usage: "theme dark | theme light | theme toggle",
    run: (ctx: any, args: string[]) => {
      const v = (args[0] || "").toLowerCase();
      if (!v || v === "toggle") {
        ctx.toggleTheme();
        ctx.print(`Theme: ${ctx.getTheme()}`, "muted");
        return;
      }
      if (v !== "dark" && v !== "light") {
        ctx.print("Usage: theme dark | theme light | theme toggle", "warn");
        return;
      }
      ctx.setTheme(v);
      ctx.print(`Theme: ${v}`, "muted");
    },
  },

  {
    name: "clear",
    aliases: ["cls"],
    description: "Clear the terminal",
    usage: "clear",
    run: (ctx: any) => ctx.clear(),
  },

  {
    name: "echo",
    description: "Print text",
    usage: 'echo "hello world"',
    run: (ctx: any, args: string[]) => {
      ctx.print(args.join(" "));
    },
  },

  {
    name: "whoami",
    description: "Print current user",
    usage: "whoami",
    run: (ctx: any) => ctx.print("Jash Karangiya", "muted"),
  },

  {
    name: "date",
    description: "Show current date/time",
    usage: "date",
    run: (ctx: any) => ctx.print(new Date().toString(), "muted"),
  },

  {
    name: "matrix",
    description: "??? (easter egg)",
    usage: "matrix",
    run: async (ctx: any) => {
      ctx.print("Wake up, Neo…", "accent");
      await sleep(350);
      ctx.print("The portfolio is not ready yet.", "muted");
      await sleep(350);

      ctx.startMatrix(6500);

      ctx.print("");
      ctx.print("Secret unlocked:", "accent");
      ctx.print("You’re early. That’s a good sign.", "ok");
      ctx.print("Type `help` to return to normal reality.", "muted");
    },
  },
];

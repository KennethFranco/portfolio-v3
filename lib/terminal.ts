import type { FSNode, TerminalLink } from "@/types/terminal";

export const HELP_TEXT = `Available commands:
  help              show this list
  about             who I am
  experience        work history
  projects [name]   list or drill into a project
  skills            tech stack
  contact           how to reach me (clickable)
  resume            open resume (clickable)
  whoami            current user
  theme             toggle terminal theme
  history           show command history
  man <command>     manual entry
  --- filesystem (saved to your browser) ---
  pwd, ls, cd <dir>, cat <file>, mkdir <dir>, touch <file>, echo <text> > <file>, rm <name>
  clear             clear the screen
Tab completes commands/filenames. ↑/↓ recall history.`;

export const PROJECTS: Record<string, { desc: string; stack: string }> = {
  "lorem-ipsum-app": { desc: "Web app, lorem ipsum stack.", stack: "Lorem, Ipsum" },
  "dolor-portal": { desc: "Internal portal, sit amet.", stack: "Dolor, Sitamet" },
  "consectetur-mobile": { desc: "Android app, adipiscing elit.", stack: "Consectetur, Adipiscing" },
};

export const ALL_COMMANDS = [
  "help", "about", "experience", "projects", "skills", "contact", "resume",
  "whoami", "sudo", "theme", "history", "man", "pwd", "ls", "cd", "cat",
  "mkdir", "touch", "rm", "echo", "clear",
];

export function defaultFs(): FSNode {
  return {
    type: "dir",
    children: {
      home: {
        type: "dir",
        children: {
          guest: {
            type: "dir",
            children: {
              "about.txt": {
                type: "file",
                content:
                  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Software engineer, MIS background.",
              },
              "skills.txt": {
                type: "file",
                content: "Lorem, Ipsum, Dolor, Sitamet, Consectetur, Adipiscing, Eiusmod, Tempor, Incididunt",
              },
              "contact.txt": { type: "file", content: "hello@kennethfranco.com" },
              projects: {
                type: "dir",
                children: {
                  "lorem-ipsum-app.txt": { type: "file", content: "Web app, lorem ipsum stack." },
                  "dolor-portal.txt": { type: "file", content: "Internal portal, sit amet." },
                  "consectetur-mobile.txt": { type: "file", content: "Android app, adipiscing elit." },
                },
              },
            },
          },
        },
      },
    },
  };
}

export function getNode(root: FSNode, pathArr: string[]): FSNode | null {
  let node: FSNode | null = root;
  for (const seg of pathArr) {
    if (!node || node.type !== "dir" || !node.children || !node.children[seg]) return null;
    node = node.children[seg];
  }
  return node;
}

function cloneFs(fs: FSNode): FSNode {
  return JSON.parse(JSON.stringify(fs));
}

export interface ExecuteResult {
  output: string;
  fs: FSNode;
  cwd: string[];
  links?: TerminalLink[];
  clear?: boolean;
  themeToggled?: boolean;
}

function lsOutput(fs: FSNode, cwd: string[]): string {
  const node = getNode(fs, cwd);
  if (!node) return "error: invalid directory";
  const names = Object.keys(node.children || {});
  if (!names.length) return "(empty)";
  return names.map((n) => (node.children![n].type === "dir" ? n + "/" : n)).join("  ");
}

function cdCommand(fs: FSNode, cwd: string[], arg?: string): { output: string; cwd: string[] } {
  let target: string[];
  if (!arg || arg === "~") target = ["home", "guest"];
  else if (arg === "/") target = [];
  else if (arg === "..") target = cwd.slice(0, -1);
  else target = [...cwd, arg];

  const node = getNode(fs, target);
  if (target.length && !node) return { output: `cd: no such directory: ${arg}`, cwd };
  if (node && node.type !== "dir") return { output: `cd: not a directory: ${arg}`, cwd };
  return { output: "/" + target.join("/"), cwd: target };
}

function catCommand(fs: FSNode, cwd: string[], arg?: string): string {
  if (!arg) return "usage: cat <file>";
  const node = getNode(fs, cwd);
  const f = node?.children?.[arg];
  if (!f) return `cat: no such file: ${arg}`;
  if (f.type === "dir") return `cat: ${arg} is a directory`;
  return f.content ?? "";
}

function mutateFs(fs: FSNode, cwd: string[], fn: (node: FSNode) => string): { output: string; fs: FSNode } {
  const fsCopy = cloneFs(fs);
  const node = getNode(fsCopy, cwd);
  if (!node) return { output: "error: invalid directory", fs };
  const output = fn(node);
  return { output, fs: fsCopy };
}

function mkdirCommand(fs: FSNode, cwd: string[], arg?: string) {
  if (!arg) return { output: "usage: mkdir <name>", fs };
  return mutateFs(fs, cwd, (node) => {
    node.children = node.children || {};
    if (node.children[arg]) return `mkdir: ${arg} already exists`;
    node.children[arg] = { type: "dir", children: {} };
    return `directory created: ${arg}`;
  });
}

function touchCommand(fs: FSNode, cwd: string[], arg?: string) {
  if (!arg) return { output: "usage: touch <name>", fs };
  return mutateFs(fs, cwd, (node) => {
    node.children = node.children || {};
    if (!node.children[arg]) node.children[arg] = { type: "file", content: "" };
    return `file created: ${arg}`;
  });
}

function rmCommand(fs: FSNode, cwd: string[], arg?: string) {
  if (!arg) return { output: "usage: rm <name>", fs };
  return mutateFs(fs, cwd, (node) => {
    if (!node.children?.[arg]) return `rm: no such file or directory: ${arg}`;
    delete node.children[arg];
    return `removed: ${arg}`;
  });
}

function echoRedirect(fs: FSNode, cwd: string[], argStr: string) {
  const [content, filename] = argStr.split(">").map((s) => s.trim());
  if (!filename) return { output: "usage: echo <text> > <file>", fs };
  return mutateFs(fs, cwd, (node) => {
    node.children = node.children || {};
    node.children[filename] = { type: "file", content };
    return `wrote ${content.length} bytes to ${filename}`;
  });
}

function manText(name?: string): string {
  if (!name) return "usage: man <command>";
  if (name === "sudo") return "SUDO(8)\n  There is no root here. This is a portfolio, not a kernel.";
  if (name === "projects")
    return "PROJECTS(1)\n  projects            list all projects\n  projects <name>     show project detail";
  if (ALL_COMMANDS.includes(name)) return `${name.toUpperCase()}(1)\n  see 'help' for a one-line description.`;
  return `No manual entry for ${name}`;
}

export function executeCommand(
  raw: string,
  fs: FSNode,
  cwd: string[],
  cmdHistory: string[]
): ExecuteResult {
  const cmd = raw.trim();
  const base: ExecuteResult = { output: "", fs, cwd };
  if (!cmd) return base;

  const [word, ...rest] = cmd.split(" ");
  const argStr = rest.join(" ");

  if (cmd === "clear") return { ...base, clear: true };
  if (cmd === "help") return { ...base, output: HELP_TEXT };
  if (word === "man") return { ...base, output: manText(rest[0]) };
  if (word === "history") return { ...base, output: cmdHistory.join("\n") || "(empty)" };
  if (word === "theme") return { ...base, output: "Theme toggled.", themeToggled: true };
  if (word === "pwd") return { ...base, output: "/" + cwd.join("/") };
  if (word === "ls") return { ...base, output: lsOutput(fs, cwd) };
  if (word === "cd") {
    const { output, cwd: newCwd } = cdCommand(fs, cwd, rest[0]);
    return { ...base, output, cwd: newCwd };
  }
  if (word === "cat") return { ...base, output: catCommand(fs, cwd, rest[0]) };
  if (word === "mkdir") {
    const { output, fs: newFs } = mkdirCommand(fs, cwd, rest[0]);
    return { ...base, output, fs: newFs };
  }
  if (word === "touch") {
    const { output, fs: newFs } = touchCommand(fs, cwd, rest[0]);
    return { ...base, output, fs: newFs };
  }
  if (word === "rm") {
    const { output, fs: newFs } = rmCommand(fs, cwd, rest[0]);
    return { ...base, output, fs: newFs };
  }
  if (word === "echo" && argStr.includes(">")) {
    const { output, fs: newFs } = echoRedirect(fs, cwd, argStr);
    return { ...base, output, fs: newFs };
  }
  if (word === "echo") return { ...base, output: argStr };
  if (word === "projects") {
    if (rest[0]) {
      const p = PROJECTS[rest[0]];
      return {
        ...base,
        output: p ? `${rest[0]}\n${p.desc}\nStack: ${p.stack}` : `no such project: ${rest[0]}`,
      };
    }
    return { ...base, output: Object.keys(PROJECTS).join("\n") + "\n\nrun 'projects <name>' for details" };
  }
  if (cmd === "contact") {
    return {
      ...base,
      output: "Reach me at:",
      links: [
        { label: "hello@kennethfranco.com", href: "mailto:hello@kennethfranco.com" },
        { label: "LinkedIn", href: "#" },
        { label: "GitHub", href: "#" },
      ],
    };
  }
  if (cmd === "resume") {
    return { ...base, output: "Resume ready:", links: [{ label: "Download resume.pdf", href: "#" }] };
  }
  if (cmd === "about")
    return {
      ...base,
      output:
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Software engineer, MIS background, building things end to end.",
    };
  if (cmd === "experience")
    return {
      ...base,
      output: "2024—Present  Company Name One\n2023—2024     Company Name Two\n2022—2023     Company Name Three",
    };
  if (cmd === "skills")
    return { ...base, output: "Lorem, Ipsum, Dolor, Sitamet, Consectetur, Adipiscing, Eiusmod, Tempor, Incididunt" };
  if (cmd === "whoami") return { ...base, output: "guest" };
  if (cmd === "sudo") return { ...base, output: "Permission denied: nice try." };

  return { ...base, output: `command not found: ${cmd}. Type 'help' for a list.` };
}

export function tabComplete(input: string, fs: FSNode, cwd: string[]): string {
  const tokens = input.split(" ");
  if (tokens.length === 1) {
    const matches = ALL_COMMANDS.filter((c) => c.startsWith(tokens[0]));
    if (matches.length === 1) return matches[0] + " ";
    return input;
  }
  const node = getNode(fs, cwd);
  const names = node?.children ? Object.keys(node.children) : [];
  const last = tokens[tokens.length - 1];
  const matches = names.filter((n) => n.startsWith(last));
  if (matches.length === 1) {
    tokens[tokens.length - 1] = matches[0];
    return tokens.join(" ");
  }
  return input;
}

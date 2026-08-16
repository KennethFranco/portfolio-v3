import { executeCommand, defaultFs, tabComplete } from "@/lib/terminal";

describe("Terminal Engine", () => {
  it("executes ls and cat commands correctly", () => {
    const fs = defaultFs();
    const res = executeCommand("cat about.txt", fs, ["home", "guest"], []);
    expect(res.output).toContain("Software engineer");
  });

  it("lists directory contents with ls", () => {
    const fs = defaultFs();
    const res = executeCommand("ls", fs, ["home", "guest"], []);
    expect(res.output).toContain("about.txt");
    expect(res.output).toContain("projects/");
  });

  it("navigates directories with cd and reports errors for bad paths", () => {
    const fs = defaultFs();
    const into = executeCommand("cd projects", fs, ["home", "guest"], []);
    expect(into.cwd).toEqual(["home", "guest", "projects"]);

    const bad = executeCommand("cd nope", fs, ["home", "guest"], []);
    expect(bad.output).toContain("no such directory");
    expect(bad.cwd).toEqual(["home", "guest"]);
  });

  it("creates and removes files without mutating the input fs", () => {
    const fs = defaultFs();
    const touched = executeCommand("touch notes.txt", fs, ["home", "guest"], []);
    expect(touched.fs.children!.home.children!.guest.children).toHaveProperty(["notes.txt"]);
    expect(fs.children!.home.children!.guest.children).not.toHaveProperty(["notes.txt"]);

    const removed = executeCommand("rm notes.txt", touched.fs, ["home", "guest"], []);
    expect(removed.fs.children!.home.children!.guest.children).not.toHaveProperty(["notes.txt"]);
  });

  it("writes redirected echo output to a new file", () => {
    const fs = defaultFs();
    const res = executeCommand("echo hello > greeting.txt", fs, ["home", "guest"], []);
    const cat = executeCommand("cat greeting.txt", res.fs, ["home", "guest"], []);
    expect(cat.output).toBe("hello");
  });

  it("tab-completes a unique command prefix", () => {
    const fs = defaultFs();
    expect(tabComplete("hel", fs, ["home", "guest"])).toBe("help ");
  });

  it("signals clear for the clear command", () => {
    const fs = defaultFs();
    const res = executeCommand("clear", fs, ["home", "guest"], []);
    expect(res.clear).toBe(true);
  });

  it("returns clickable links for the contact command", () => {
    const fs = defaultFs();
    const res = executeCommand("contact", fs, ["home", "guest"], []);
    expect(res.links?.[0].href).toBe("mailto:hello@kennethfranco.com");
  });
});

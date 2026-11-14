/**
 * Read a Neovim colorscheme's highlight groups by loading it in a headless Neovim.
 *
 * Colorschemes are code, so each run is contained: `sandbox-exec` denies all network access and
 * every file write outside a throwaway directory, Neovim starts with `--clean` (no user config,
 * no plugins), HOME and the XDG directories point into that directory, and a run is killed after
 * a few seconds. Only the repository's colors/, lua/ and autoload/ trees are put on disk.
 */
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize, sep } from "node:path";
import { CACHE } from "./http.ts";

export const NVIM = join(process.cwd(), ".cache", "tools", "nvim-macos-arm64", "bin", "nvim");

export interface Hl {
  fg?: string;
  bg?: string;
}

export interface Dump {
  background: "dark" | "light";
  groups: Map<string, Hl>;
}

const DUMP_LUA = `
local name, bg, groups = arg[1], arg[2], arg[3]
vim.o.termguicolors = true
vim.o.background = bg
local ok, err = pcall(vim.cmd.colorscheme, name)
if not ok then
  io.stderr:write(tostring(err))
  os.exit(3)
end
local hex = function(n) return n and string.format("#%06x", n) or nil end
local out = { background = vim.o.background, groups = {} }
for g in string.gmatch(groups, "[^,]+") do
  local okh, h = pcall(vim.api.nvim_get_hl, 0, { name = g, link = false })
  if okh and (h.fg or h.bg) then
    local fg, bg2 = h.fg, h.bg
    if h.reverse then fg, bg2 = bg2, fg end
    out.groups[g] = { fg = hex(fg), bg = hex(bg2) }
  end
end
io.write(vim.json.encode(out))
`;

let workDir: string | undefined;

function setup(): string {
  if (workDir) return workDir;
  workDir = mkdtempSync(join(tmpdir(), "et-nvim-"));
  writeFileSync(join(workDir, "dump.lua"), DUMP_LUA);
  writeFileSync(
    join(workDir, "sandbox.sb"),
    `(version 1)
(allow default)
(deny network*)
(deny file-write*)
(allow file-write* (subpath "${workDir}") (subpath "/private${workDir}") (subpath "/dev"))
`,
  );
  process.on("exit", () => workDir && rmSync(workDir, { recursive: true, force: true }));
  return workDir;
}

export const nvimAvailable = () => process.platform === "darwin" && existsSync(NVIM);

/** Write the parts of a repository a colorscheme can load to a directory of its own. */
export function stageRepo(id: string, files: Map<string, Buffer>): string {
  const root = join(CACHE, "nvim-repos", id.replace(/[^a-z0-9._-]+/gi, "__"));
  rmSync(root, { recursive: true, force: true });
  for (const [path, data] of files) {
    const rel = normalize(path.split("/").slice(1).join("/"));
    if (!rel || rel.startsWith("..") || rel.startsWith(sep)) continue;
    const target = join(root, rel);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, data);
  }
  return root;
}

/** Load `scheme` from `repo` with 'background' set to `bg` and return the resolved highlights. */
export function dump(repo: string, scheme: string, bg: "dark" | "light", groups: string[]): Promise<Dump | null> {
  const dir = setup();
  const home = mkdtempSync(join(dir, "home-"));
  const env = {
    PATH: "/usr/bin:/bin",
    HOME: home,
    XDG_CONFIG_HOME: join(home, "config"),
    XDG_DATA_HOME: join(home, "data"),
    XDG_STATE_HOME: join(home, "state"),
    XDG_CACHE_HOME: join(home, "cache"),
    TMPDIR: home,
    TERM: "dumb",
  };
  const args = [
    "-f",
    join(dir, "sandbox.sb"),
    NVIM,
    "--clean",
    "--headless",
    "-i",
    "NONE",
    "--cmd",
    `set rtp^=${repo.replace(/([ ,\\])/g, "\\$1")}`,
    "-l",
    join(dir, "dump.lua"),
    scheme,
    bg,
    groups.join(","),
  ];
  return new Promise((resolve) => {
    execFile("/usr/bin/sandbox-exec", args, { env, cwd: home, timeout: 8000, maxBuffer: 4 << 20 }, (err, stdout) => {
      rmSync(home, { recursive: true, force: true });
      if (err || !stdout.trim()) return resolve(null);
      try {
        const parsed: unknown = JSON.parse(stdout.slice(stdout.indexOf("{")));
        if (typeof parsed !== "object" || parsed === null) return resolve(null);
        const background = "background" in parsed && parsed.background === "light" ? "light" : "dark";
        const raw = "groups" in parsed && typeof parsed.groups === "object" && parsed.groups !== null ? parsed.groups : {};
        const map = new Map<string, Hl>();
        for (const [k, v] of Object.entries(raw)) {
          if (typeof v !== "object" || v === null) continue;
          const fg = "fg" in v && typeof v.fg === "string" ? v.fg : undefined;
          const bgc = "bg" in v && typeof v.bg === "string" ? v.bg : undefined;
          map.set(k, { fg, bg: bgc });
        }
        resolve({ background, groups: map });
      } catch {
        resolve(null);
      }
    });
  });
}

importScripts("./inflate.js");
self.onmessage = ({ data }) => {
  self.onmessage = null;
  run(data).catch((error) => postMessage({ type: "error", message: String(error) }));
};

async function run({ samples, first, cols, rows, themes, theme }) {
  const base = new URL("/playground/assets/helix/", location.href).href;
  const { init, runWasix, Directory } = await import(base + "index.mjs");
  const [binary, bundle] = await Promise.all([
    inflate(base + "helix.wasm.bin"),
    inflate(base + "runtime-bundle.json.bin"),
    init({ sdkUrl: base + "index.mjs", workerUrl: base + "worker.mjs" }),
  ]);
  const runtime = JSON.parse(new TextDecoder().decode(bundle));
  await Promise.all(
    ["rust", "python", "go", "html", "css"].map(async (lang) => {
      const name = lang + ".wasm";
      runtime["grammars/" + name] = new Uint8Array(await inflate(base + name + ".bin"));
    }),
  );
  Object.assign(runtime, themes);
  const instance = await runWasix(new Uint8Array(binary), {
    program: "hx",
    cwd: "/tmp",
    args: ["/tmp/" + samples[first].filename],
    cols,
    rows,
    env: {
      TERM: "xterm-256color",
      COLORTERM: "truecolor",
      HOME: "/home",
      HELIX_RUNTIME: "/runtime",
      XDG_CONFIG_HOME: "/config",
      XDG_DATA_HOME: "/data",
      XDG_CACHE_HOME: "/cache",
      COLUMNS: String(cols),
      LINES: String(rows),
      TOKIO_WORKER_THREADS: "2",
      RAYON_NUM_THREADS: "1",
    },
    mount: {
      "/tmp": new Directory(Object.fromEntries(samples.map((s) => [s.filename, s.code]))),
      "/home": new Directory(),
      "/data/helix": new Directory({ excluded_workspaces: "/tmp\n/\n" }),
      "/cache/helix": new Directory(),
      "/runtime": new Directory(runtime),
      "/config/helix": new Directory({
        "config.toml": 'theme = "' + theme + '"\n[editor.lsp]\nenable = false\n',
      }),
    },
  });
  const writer = instance.stdin.getWriter();
  self.onmessage = ({ data }) => writer.write(data);
  instance.stdout.pipeTo(
    new WritableStream({
      write(bytes) {
        postMessage({ type: "terminal-output-bytes", bytes });
      },
    }),
  );
  instance.stderr.pipeTo(new WritableStream({ write() {} }));
  await instance.wait();
  postMessage({ type: "exit" });
}

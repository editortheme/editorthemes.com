// Adapted from Neovim v0.13.0 src/wasm/nvim-worker.js (Apache-2.0).
// Only MEMFS is used. Never persist a visitor's buffers or log RPC bytes.
function fail(error) {
  postMessage({ type: "error", message: String(error) });
}

self.onunhandledrejection = (event) => fail(event.reason);
self.onmessage = ({ data }) => {
  self.onmessage = null;
  start(data).catch(fail);
};

importScripts("./inflate.js");

async function start({ runtime, plugins, samples, input }) {
  const [data, wasm, files] = await Promise.all([
    inflate(runtime + "/nvim.data.bin"),
    inflate(runtime + "/nvim.wasm.bin").then((bytes) => WebAssembly.compile(bytes)),
    fetch(plugins).then((response) => {
      if (!response.ok) throw new Error("Theme download failed");
      return response.json();
    }),
  ]);
  importScripts(runtime + "/nvim.js");
  const m = await createNvim({
    getPreloadedPackage: () => data,
    instantiateWasm(imports, ready) {
      const instance = new WebAssembly.Instance(wasm, imports);
      ready(instance, wasm);
      return instance.exports;
    },
    noInitialRun: true,
    interactive: false,
    stdout() {},
    stderr() {},
    preRun: [
      (module) =>
        Object.assign(module.ENV, {
          TERM: "xterm-256color",
          HOME: "/home/user",
          VIMRUNTIME: "/runtime",
        }),
    ],
  });
  const fs = m.FS;
  for (const path of ["/home/user/.config/nvim", "/home/user/.local/share/nvim", "/home/user/.cache/nvim", "/samples"]) {
    fs.mkdirTree(path);
  }
  for (const [path, source] of Object.entries(files)) {
    fs.mkdirTree(path.slice(0, path.lastIndexOf("/")));
    fs.writeFile(path, source);
  }
  for (const sample of samples) fs.writeFile("/samples/" + sample.filename, sample.code);
  fs.chdir("/samples");

  // The embedded stdio channel duplicates the TTY. libuv polls fd 9 in this build.
  const state = new Int32Array(input, 0, 2);
  const ring = new Uint8Array(input, 8);
  fs.streams[0].tty.ops.get_char = () => {
    const tail = Atomics.load(state, 1);
    if (tail === Atomics.load(state, 0)) return undefined;
    const value = ring[tail];
    const next = (tail + 1) % ring.length;
    Atomics.store(state, 1, next);
    const unread = (Atomics.load(state, 0) - next + ring.length) % ring.length;
    m.ccall("uv_browser_set_readable", null, ["number", "number"], [9, unread]);
    return value;
  };
  fs.streams[1].stream_ops.write = (_, buffer, offset, length) => {
    const bytes = new Uint8Array(length);
    bytes.set(buffer.subarray(offset, offset + length));
    postMessage({ type: "output", bytes }, [bytes.buffer]);
    return length;
  };
  const args = ["nvim", "--embed", "-u", "NONE", "-i", "NONE", "-n", "--cmd", "set noautoread nomodeline"];
  const argv = m._malloc((args.length + 1) * 4);
  args.forEach((arg, i) => {
    const length = m.lengthBytesUTF8(arg) + 1;
    const ptr = m._malloc(length);
    m.stringToUTF8(arg, ptr, length);
    m.setValue(argv + i * 4, ptr, "*");
  });
  m.setValue(argv + args.length * 4, 0, "*");
  const ptr = m.ccall("uv_browser_get_shared_state_ptr", "number", [], []);
  postMessage({ type: "ready", memory: m.HEAPU8.buffer, ptr });
  try {
    await m._nvim_main(args.length, argv);
  } catch (error) {
    if (error.name !== "ExitStatus") throw error;
  }
  postMessage({ type: "exit" });
}

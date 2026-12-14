// GNU Emacs via Wasmacs. Only an in-memory filesystem and terminal are
// connected. No process service, network bridge or saved home directory.
importScripts("./inflate.js");

self.onmessage = ({ data }) => {
  self.onmessage = null;
  run(data).catch((error) => postMessage({ type: "error", message: String(error) }));
};

async function run({ input, size, samples, first }) {
  const base = "/playground/assets/emacs/";
  const [dump, files, binary, init] = await Promise.all([
    inflate(base + "bootstrap-emacs.pdmp.bin"),
    inflate(base + "temacs.data.bin"),
    inflate(base + "temacs.wasm.bin"),
    fetch("/playground/samples.el").then((r) => {
      if (!r.ok) throw Error("Missing Emacs configuration");
      return r.text();
    }),
  ]);
  Object.assign(self, {
    __wasmacsInputSAB: input,
    __wasmacsTerminalSizeSAB: size.buffer,
    __wasmacsTerminalRows: size[2],
    __wasmacsTerminalCols: size[1],
    __wasmacsTerminalResizeSeen: 0,
    __wasmacsTerminalInputBytes: [],
    __wasmacsTerminalOutputBytes: [],
    __wasmacsSentOutputCount: 0,
  });
  // The upstream bridge keeps a diagnostic copy of every terminal byte.
  // Drop the sent prefix after a flush to bound long-running sessions.
  const send = self.postMessage.bind(self);
  self.postMessage = (msg) => {
    if (msg.type === "terminal-output-bytes") {
      send(msg);
      self.__wasmacsTerminalOutputBytes.length = 0;
      self.__wasmacsSentOutputCount = 0;
    } else if (msg.type === "timing-wait-enter" && msg.waitNum === 1) send({ type: "ready" });
    else if (msg.type === "error") send(msg);
  };
  await new Promise((resolve, reject) => {
    globalThis.Module = {
      noInitialRun: true,
      thisProgram: "/temacs",
      wasmBinary: new Uint8Array(binary),
      getPreloadedPackage: () => files,
      onRuntimeInitialized: resolve,
      onAbort: reject,
      preRun: [
        () =>
          Object.assign(ENV, {
            LANG: "C",
            HOME: "/home/user",
            USER: "user",
            LOGNAME: "user",
            TERM: "xterm-256color",
            TERMCAP:
              "xterm-256color:co#80:li#24:Co#256:cl=\\E[H\\E[2J:cm=\\E[%i%d;%dH:up=\\E[A:do=\\E[B:nd=\\E[C:le=\\b:bs:ku=\\E[A:kd=\\E[B:kr=\\E[C:kl=\\E[D:kh=\\E[H:@7=\\E[F:kD=\\E[3~:vi=\\E[?25l:ve=\\E[?25h:so=\\E[7m:se=\\E[27m:us=\\E[4m:ue=\\E[24m:md=\\E[1m:mr=\\E[7m:me=\\E[0m:AF=\\E[38;5;%dm:AB=\\E[48;5;%dm:op=\\E[39;49m:",
          }),
      ],
    };
    importScripts(base + "temacs.js");
  });
  const fs = Module.FS;
  for (let fd = 0; fd <= 2; fd++) {
    const tty = fs.getStream(fd)?.tty;
    if (!tty) continue;
    Object.assign(tty.ops, {
      put_char: (_, val) => {
        if (val !== null) self.__wasmacsTerminalOutputBytes.push(val & 255);
      },
      get_char: () => self.__wasmacsTerminalInputBytes.shift(),
      fsync() {},
      ioctl_tcgets: () => ({
        c_iflag: 0,
        c_oflag: 0,
        c_cflag: 2237,
        c_lflag: 0,
        c_cc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, ...Array(16).fill(0)],
      }),
      ioctl_tcsets: () => 0,
      ioctl_tiocgwinsz: () => [size[2], size[1]],
    });
  }
  fs.mkdirTree("/home/user/.emacs.d");
  fs.writeFile("/temacs", new Uint8Array([0]));
  fs.chmod("/temacs", 0o755);
  fs.writeFile("/bootstrap-emacs.pdmp", new Uint8Array(dump));
  const term = "/usr/local/share/emacs/30.2/lisp/term/xterm";
  fs.unlink(term + ".elc");
  fs.writeFile(term + ".el", "(defun terminal-init-xterm () (require 'term/tty-colors))\n(provide 'term/xterm)");
  for (const sample of samples) fs.writeFile("/home/user/" + sample.filename, sample.code);
  fs.writeFile("/samples.el", init);
  Module.callMain([
    "--dump-file=/bootstrap-emacs.pdmp",
    "--quick",
    "--no-splash",
    "-nw",
    "--eval",
    "(setq sample-names '" +
      "(" +
      samples.map((s) => JSON.stringify(s.filename)).join(" ") +
      ") sample-first " +
      first +
      ")",
    "-l",
    "/samples.el",
  ]);
  send({ type: "exit" });
}

import { decodeMultiStream, encode } from "@msgpack/msgpack";
import { runtimePath, pluginPath, type Sample } from "../../lib/playground";

type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void };

/** Neovim 0.13's WASM transport. The worker blocks in libuv, so input must
 * wake its shared futex directly. Publish only whole MessagePack frames. */
export class NvimRpc {
  private worker = new Worker("/playground/nvim-worker.js");
  private input = new SharedArrayBuffer(8 + 262144);
  private indices = new Int32Array(this.input, 0, 2);
  private ring = new Uint8Array(this.input, 8);
  private uv?: Int32Array;
  private serial = 0;
  private pending = new Map<number, Pending>();
  private queue!: ReadableStreamDefaultController<Uint8Array>;
  private closed = false;

  constructor(
    private notify: (method: string, args: unknown[]) => void,
    private fail: (error: Error) => void,
  ) {}

  async start(samples: Sample[]): Promise<void> {
    const output = new ReadableStream<Uint8Array>({
      start: (controller) => {
        this.queue = controller;
      },
    });
    void this.read(output).catch((error) => {
      if (!this.closed) this.fail(error);
    });
    return new Promise((resolve, reject) => {
      const error = (reason: Error) => {
        reject(reason);
        this.fail(reason);
      };
      this.worker.onerror = (e) => error(new Error(e.message || "Could not start the editor worker"));
      this.worker.onmessage = ({ data }) => {
        if (this.closed) return;
        if (data.type === "ready") {
          this.uv = new Int32Array(data.memory, data.ptr, 257);
          resolve();
        } else if (data.type === "output") this.queue.enqueue(data.bytes);
        else error(new Error(data.message ?? "Neovim exited"));
      };
      this.worker.postMessage({ runtime: runtimePath, plugins: pluginPath, input: this.input, samples });
    });
  }

  private async read(stream: ReadableStream<Uint8Array>) {
    for await (const message of decodeMultiStream(stream)) {
      if (!Array.isArray(message) || this.closed) continue;
      const [kind, id, payload, result] = message;
      if (kind === 2) this.notify(id, payload);
      if (kind === 1) {
        const request = this.pending.get(id);
        this.pending.delete(id);
        if (payload) request?.reject(new Error(String(payload[1] ?? payload)));
        else request?.resolve(result);
      }
    }
  }

  request(method: string, args: unknown[] = []): Promise<unknown> {
    return new Promise((resolve, reject) => {
      if (!this.uv || this.closed) throw new Error("Editor is offline");
      const id = ++this.serial;
      const bytes = encode([0, id, method, args]);
      const { ring, indices, uv } = this;
      const head = Atomics.load(indices, 0);
      const free = (Atomics.load(indices, 1) - head - 1 + ring.length) % ring.length;
      if (bytes.length > free) throw new Error("Neovim input queue is full");
      this.pending.set(id, { resolve, reject });
      const split = Math.min(bytes.length, ring.length - head);
      ring.set(bytes.subarray(0, split), head);
      ring.set(bytes.subarray(split));
      const end = (head + bytes.length) % ring.length;
      Atomics.store(indices, 0, end);
      // generation followed by readable[256]. Neovim's duplicated stdin is fd 9.
      Atomics.store(uv, 1 + 9, (end - Atomics.load(indices, 1) + ring.length) % ring.length);
      Atomics.add(uv, 0, 1);
      Atomics.notify(uv, 0, 1);
    });
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.worker.terminate();
    this.worker.onmessage = null;
    this.queue?.close();
    for (const pending of this.pending.values()) pending.reject(new Error("Session ended"));
    this.pending.clear();
    this.uv = undefined;
  }
}

import { gunzipSync } from "node:zlib";

/** Regular files in a (gzipped) tar archive whose names pass `filter`. */
export function untar(data: Uint8Array, filter: (name: string) => boolean = () => true): Map<string, Buffer> {
  const buf = data[0] === 0x1f && data[1] === 0x8b ? gunzipSync(data) : Buffer.from(data);
  const out = new Map<string, Buffer>();
  let offset = 0;
  let longName: string | undefined;
  while (offset + 512 <= buf.length) {
    const header = buf.subarray(offset, offset + 512);
    if (header.every((b) => b === 0)) break;
    const field = (start: number, len: number) => header.subarray(start, start + len).toString("utf8").replace(/\0.*$/s, "");
    let name = field(0, 100);
    const prefix = field(345, 155);
    if (prefix) name = `${prefix}/${name}`;
    const size = parseInt(field(124, 12).trim() || "0", 8);
    const type = String.fromCharCode(header[156] ?? 48);
    const body = buf.subarray(offset + 512, offset + 512 + size);
    if (type === "L") {
      longName = body.toString("utf8").replace(/\0.*$/s, "");
    } else {
      if (longName) {
        name = longName;
        longName = undefined;
      }
      name = name.replace(/^\.\//, "");
      if ((type === "0" || type === "\0") && filter(name)) out.set(name, Buffer.from(body));
    }
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}

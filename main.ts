import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

// Byte-value table: -1 = ASCII space (skip), -2 = illegal byte,
// 0..9 = digit value, 10..35 = letter value (either case).
const VAL = new Int8Array(256).fill(-2);
VAL[32] = -1;
for (let i = 0; i < 10; i++) VAL[48 + i] = i;
for (let i = 0; i < 26; i++) {
  VAL[65 + i] = 10 + i;
  VAL[97 + i] = 10 + i;
}

function run(buf: Buffer): Buffer {
  const val = VAL;
  const chunks: Buffer[] = [];
  let out = Buffer.allocUnsafe(1 << 20);
  let o = 0;
  const len = buf.length;
  let pos = 0;
  while (pos < len) {
    let count = 0; // significant characters on this line
    let cc0 = 88; // 'X'
    let cc1 = 88;
    let tail = 0; // first four characters expanded, 6 decimal digits
    let rem = 0; // running mod-97 accumulator for characters 5..
    let bad = false;
    let i = pos;
    for (; i < len; i++) {
      const v = val[buf[i]];
      if (v === -1) continue;
      if (buf[i] === 10) break;
      if (v === -2 || count === 34) {
        if (buf[i] === 13 && (i + 1 === len || buf[i + 1] === 10)) break;
        bad = true;
        break;
      }
      if (count < 2) {
        if (v < 10) {
          bad = true;
          break;
        }
        if (count === 0) cc0 = v + 55;
        else cc1 = v + 55;
        tail = tail * 100 + v;
      } else if (count < 4) {
        if (v > 9) {
          bad = true;
          break;
        }
        tail = tail * 10 + v;
      } else {
        rem = v > 9 ? rem * 100 + v : rem * 10 + v;
        if (rem >= 10000000) rem %= 97;
      }
      count++;
    }
    if (bad) {
      // CC is still the first two significant characters when both are
      // letters, even if a later character broke the line. The scan
      // above may have stopped before recording them (illegal byte
      // first), so rescan the line head only in that case.
      if (count < 2) {
        let seen = 0;
        let a = 88;
        let b = 88;
        for (let j = pos; j < len && buf[j] !== 10 && seen < 2; j++) {
          const v = val[buf[j]];
          if (v === -1) continue;
          if (v < 10) break;
          if (seen === 0) a = v + 55;
          else b = v + 55;
          seen++;
        }
        if (seen === 2) {
          cc0 = a;
          cc1 = b;
        } else {
          cc0 = 88;
          cc1 = 88;
        }
      }
      const nl = buf.indexOf(10, i);
      pos = nl < 0 ? len : nl + 1;
    } else {
      pos = buf[i] === 13 ? i + 2 : i + 1;
      if (count < 2) {
        cc0 = 88;
        cc1 = 88;
      }
    }
    // 10^6 mod 97 = 27, so moving the first four characters (six
    // decimal digits) to the end is ((rem % 97) * 27 + tail) % 97.
    const valid =
      !bad && count >= 15 && ((rem % 97) * 27 + tail) % 97 === 1;
    if (o + 11 > out.length) {
      chunks.push(out.subarray(0, o));
      out = Buffer.allocUnsafe(1 << 20);
      o = 0;
    }
    out[o++] = cc0;
    out[o++] = cc1;
    out[o++] = 32;
    if (valid) {
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
    } else {
      out[o++] = 73; // I
      out[o++] = 78; // N
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
    }
    out[o++] = 10;
  }
  chunks.push(out.subarray(0, o));
  return Buffer.concat(chunks);
}

let name: string | null = null;
try {
  name = readdirSync("/input").find((n) => n.endsWith(".in")) ?? null;
} catch {
  name = null;
}
if (name) {
  const result = run(readFileSync("/input/" + name));
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + name.slice(0, -3) + ".out", result);
} else {
  process.stdout.write(run(readFileSync(0)));
}

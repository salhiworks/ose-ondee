// Headlines are set as large as their longest line allows. The widths of the
// letters are known here (Mona Sans, weight 850, width 108%, in thousandths of
// the letter size), so the size is already right in the page that is sent and
// nothing jumps when the font arrives.
const W: Record<string, number> = { a: 673, b: 673, c: 611, d: 673, e: 622, f: 405, g: 650, h: 667, i: 294, j: 294, k: 668, l: 294, m: 1018, n: 667, o: 633, p: 673, q: 673, r: 429, s: 569, t: 437, u: 668, v: 626, w: 871, x: 666, y: 616, z: 561, A: 794, B: 727, C: 791, D: 774, E: 664, F: 641, G: 836, H: 820, I: 314, J: 446, K: 780, L: 590, M: 955, N: 816, O: 823, P: 696, Q: 866, R: 756, S: 696, T: 658, U: 758, V: 805, W: 1071, X: 816, Y: 774, Z: 659, ' ': 256, '.': 236, ',': 244, '-': 423, "'": 221, '’': 244, '&': 775, 'ß': 716, '!': 281 };

/** The width of a text in letter sizes; `tight` is the space taken away after each letter. */
export function widthOf(text: string, tight = 0.045): number {
  let sum = 0;
  for (const c of text) sum += (W[c] ?? W[c.normalize('NFD')[0]!] ?? (/\d/.test(c) ? 640 : 1000)) / 1000 - tight;
  return Math.max(0.6, sum);
}

/**
 * Breaks a name into the lines that can be set largest in a space that is
 * `wide` by `high` (any unit), and says how wide the longest line is.
 */
export function stack(text: string, wide = 41, high = 27): { lines: string[]; em: number } {
  const words = text.trim().split(/\s+/);
  let best = { lines: [text], em: widthOf(text), size: 0 };
  for (let n = 1; n <= Math.min(words.length, 6); n++) {
    // The narrowest width at which the words fit on n lines.
    const all = words.map((x) => widthOf(x)), limits = new Set<number>();
    for (let i = 0; i < words.length; i++) for (let k = i, sum = 0; k < words.length; k++) limits.add((sum += all[k]! + (k > i ? 0.21 : 0)));
    for (const limit of [...limits].filter((x) => x >= Math.max(...all) - 1e-9).sort((a, b) => a - b)) {
      const lines: string[] = []; let line = '', sum = 0;
      words.forEach((x, i) => { if (line && sum + 0.21 + all[i]! <= limit + 1e-9) { line += ` ${x}`; sum += 0.21 + all[i]!; } else { if (line) lines.push(line); line = x; sum = all[i]!; } });
      lines.push(line);
      if (lines.length > n) continue;
      const size = Math.min(wide / limit, high / (lines.length * 0.97));
      if (size > best.size + 1e-9) best = { lines, em: limit, size };
      break;
    }
  }
  return { lines: best.lines, em: Math.round(best.em * 1000) / 1000 };
}

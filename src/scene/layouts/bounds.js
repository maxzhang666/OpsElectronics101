import { B } from "./basics.js";

export function layoutExtent(e) {
  let t = (e.extent ?? []).map((e) => e.clone());
  for (let n of Object.values(e.place)) {
    let e = n.at;
    if (!e) {
      continue;
    }
    let r = n.key?.startsWith(`big-meter`)
      ? 17
      : n.key === `lamp`
        ? 10
        : n.key?.startsWith(`big-supply`)
          ? 8.5
          : 13;
    let i = n.key?.startsWith(`big-meter`)
      ? 26
      : n.key === `lamp`
        ? 34
        : n.key?.startsWith(`big-supply`)
          ? 9
          : 30;
    for (let [n, a] of [
      [-r, -r],
      [r, -r],
      [-r, r],
      [r, r],
    ]) {
      t.push(B(e.x + n, e.y, e.z + a), B(e.x + n, e.y + i, e.z + a));
    }
  }
  return t;
}

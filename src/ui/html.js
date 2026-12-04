export var escapeHtml = (e) =>
  String(e)
    .replace(
      /[&<>]/g,
      (e) =>
        ({
          "&": `&amp;`,
          "<": `&lt;`,
          ">": `&gt;`,
        })[e],
    )
    .replace(/µ/g, `<span class="keep-case">µ</span>`);
export function escapeAttribute(e) {
  return String(e).replace(
    /[&<>"]/g,
    (e) =>
      ({
        "&": `&amp;`,
        "<": `&lt;`,
        ">": `&gt;`,
        '"': `&quot;`,
      })[e],
  );
}

import { currentLanguage, currentLocale, isCjkLanguage, uppercaseLocale } from "../i18n.js";

var Ms = (e) => String(e).padStart(2, `0`);
var Ns = (e) =>
  uppercaseLocale(
    e
      .toLocaleString(currentLocale(), {
        month: `short`,
      })
      .replace(`.`, ``)
      .slice(0, currentLanguage() === `el` ? 4 : 3),
  );
export function startClock(e, t) {
  let n = () => {
    let n = new Date();
    e.textContent = isCjkLanguage()
      ? n.toLocaleDateString(currentLocale(), {
          year: `numeric`,
          month: currentLanguage() === `ko` ? `numeric` : `long`,
          day: `numeric`,
        })
      : /^(ar|he)/.test(currentLanguage())
        ? `\u2067${n.toLocaleDateString(currentLocale(), {
            year: `numeric`,
            month: `long`,
            day: `numeric`,
            numberingSystem: `latn`,
          })}\u2069`
        : currentLanguage() === `vi`
          ? `${Ms(n.getDate())}/${Ms(n.getMonth() + 1)}/${n.getFullYear()}`
          : currentLanguage() === `en`
            ? `${Ns(n)} ${Ms(n.getDate())}, ${n.getFullYear()}`
            : `${Ms(n.getDate())} ${Ns(n)} ${n.getFullYear()}`;
    t.textContent = `${Ms(n.getHours())}:${Ms(n.getMinutes())}:${Ms(n.getSeconds())}`;
  };
  n();
  setInterval(n, 1000);
  return n;
}

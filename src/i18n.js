var languageStorageKey = `learn-electronics:lang`;
export var languages = [
  {
    code: `en`,
    name: `English`,
    english: `English`,
  },
  {
    code: `es`,
    name: `Español`,
    english: `Spanish`,
    load: () => import("./i18n/locales/es.js"),
  },
  {
    code: `pt`,
    name: `Português`,
    english: `Portuguese`,
    tag: `pt-BR`,
    load: () => import("./i18n/locales/pt.js"),
  },
  {
    code: `fr`,
    name: `Français`,
    english: `French`,
    load: () => import("./i18n/locales/fr.js"),
  },
  {
    code: `it`,
    name: `Italiano`,
    english: `Italian`,
    load: () => import("./i18n/locales/it.js"),
  },
  {
    code: `de`,
    name: `Deutsch`,
    english: `German`,
    load: () => import("./i18n/locales/de.js"),
  },
  {
    code: `nl`,
    name: `Nederlands`,
    english: `Dutch`,
    load: () => import("./i18n/locales/nl.js"),
  },
  {
    code: `pl`,
    name: `Polski`,
    english: `Polish`,
    load: () => import("./i18n/locales/pl.js"),
  },
  {
    code: `tr`,
    name: `Türkçe`,
    english: `Turkish`,
    load: () => import("./i18n/locales/tr.js"),
  },
  {
    code: `id`,
    name: `Bahasa Indonesia`,
    english: `Indonesian`,
    load: () => import("./i18n/locales/id.js"),
  },
  {
    code: `vi`,
    name: `Tiếng Việt`,
    english: `Vietnamese`,
    load: () => import("./i18n/locales/vi.js"),
  },
  {
    code: `el`,
    name: `Ελληνικά`,
    english: `Greek`,
    load: () => import("./i18n/locales/el.js"),
  },
  {
    code: `uk`,
    name: `Українська`,
    english: `Ukrainian`,
    load: () => import("./i18n/locales/uk.js"),
  },
  {
    code: `ru`,
    name: `Русский`,
    english: `Russian`,
    load: () => import("./i18n/locales/ru.js"),
  },
  {
    code: `zh`,
    name: `简体中文`,
    english: `Chinese (Simplified)`,
    tag: `zh-CN`,
    badge: `简`,
    load: () => import("./i18n/locales/zh.js"),
  },
  {
    code: `zh-TW`,
    name: `繁體中文`,
    english: `Chinese (Traditional)`,
    badge: `繁`,
    load: () => import("./i18n/locales/zh-TW.js"),
  },
  {
    code: `ja`,
    name: `日本語`,
    english: `Japanese`,
    load: () => import("./i18n/locales/ja.js"),
  },
  {
    code: `ko`,
    name: `한국어`,
    english: `Korean`,
    load: () => import("./i18n/locales/ko.js"),
  },
  {
    code: `ar`,
    name: `العربية`,
    english: `Arabic`,
    load: () => import("./i18n/locales/ar.js"),
  },
  {
    code: `he`,
    name: `עברית`,
    english: `Hebrew`,
    load: () => import("./i18n/locales/he.js"),
  },
];
export var isCjkLanguage = () => /^(zh|ja|ko)/.test(languageCode);
export var languageBadge = (e) => languages.find((t) => t.code === e)?.badge ?? e.toUpperCase();
var languageCode = `en`;
var translations = null;
var $o = new Set();
var es = null;
export var currentLanguage = () => languageCode;
export var currentLocale = () => languages.find((e) => e.code === languageCode)?.tag ?? languageCode;
export var uppercaseLocale = (e) => String(e).toLocaleUpperCase(currentLocale());
export function onLanguageChange(e) {
  $o.add(e);
  return () => $o.delete(e);
}
export function initialLanguage() {
  let e = null;
  try {
    e = new URLSearchParams(location.search).get(`lang`) || localStorage.getItem(languageStorageKey);
  } catch {}
  if (languages.some((t) => t.code === e)) {
    return e;
  } else {
    return `en`;
  }
}
export async function setLanguage(e, { save: t = true, fonts: n } = {}) {
  let r = languages.find((t) => t.code === e) ?? languages[0];
  let [i] = await Promise.all([r.load?.(), n]);
  let a = i?.default ?? null;
  languageCode = r.code;
  translations = a ? new Map(Object.entries(a)) : null;
  ps.clear();
  document.documentElement.lang = r.tag ?? languageCode;
  let o = a
    ? [...new Set(Object.values(a).join(``))].filter((e) => e > `ÿ` && e < `⺀` && /\p{L}/u.test(e)).join(``)
    : ``;
  if (o && document.fonts?.load) {
    await Promise.all(
      [`500`, `600`, `700`].map((e) => document.fonts.load(`${e} 40px "Barlow Semi Condensed"`, o)),
    ).catch(() => {});
  }
  if (t) {
    try {
      localStorage.setItem(languageStorageKey, languageCode);
    } catch {}
  }
  for (let e of $o) {
    e(languageCode);
  }
  return languageCode;
}
export function collectTranslationKeys(e) {
  es = e;
}
var cs = RegExp(
  `(?<![\\w.,·])[−-]?\\d+(?:[.,]\\d+)*(?:\\s?(?:kΩ|MΩ|GΩ|Ω|mAh|mA|µA|nA|A|mV|kV|V~|V|µF|nF|pF|mF|F|mW|kW|W|kHz|Hz|ms|µs|s|°C|°|%|rpm|cm|mm|h|min)(?![\\w]))?(?![\\w])`,
  `gu`,
);
var ls = /(<[^>]+>)/;
function us(e) {
  let t = [];
  let n = [];
  return {
    key: e
      .split(ls)
      .map((e) =>
        e.startsWith(`<`)
          ? /\s[\w-]+=/.test(e)
            ? (n.push(e), `{t${n.length - 1}}`)
            : e
          : e.replace(cs, (e) => {
              t.push(e);
              return `{${t.length - 1}}`;
            }),
      )
      .join(``)
      .replace(/\s+/g, ` `)
      .trim(),
    values: t,
    tags: n,
  };
}
var ds = {
  es: {
    decimal: `.`,
    group: ` `,
    from: 5,
  },
  pt: {
    decimal: `,`,
    group: `.`,
    from: 4,
  },
  fr: {
    decimal: `,`,
    group: ` `,
    from: 5,
  },
  it: {
    decimal: `,`,
    group: `.`,
    from: 5,
  },
  de: {
    decimal: `,`,
    group: `.`,
    from: 5,
  },
  nl: {
    decimal: `,`,
    group: `.`,
    from: 5,
  },
  pl: {
    decimal: `,`,
    group: ` `,
    from: 5,
  },
  tr: {
    decimal: `,`,
    group: `.`,
    from: 4,
  },
  id: {
    decimal: `,`,
    group: `.`,
    from: 4,
  },
  vi: {
    decimal: `,`,
    group: `.`,
    from: 4,
  },
  el: {
    decimal: `,`,
    group: `.`,
    from: 5,
  },
  uk: {
    decimal: `,`,
    group: ` `,
    from: 5,
  },
  ru: {
    decimal: `,`,
    group: ` `,
    from: 5,
  },
};
function fs(e) {
  let t = ds[languageCode];
  if (t) {
    return e.replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g, (e) => {
      let [n, r] = e.replace(/,/g, ``).split(`.`);
      let i = n.length >= t.from ? n.replace(/\B(?=(\d{3})+(?!\d))/g, t.group) : n;
      if (r === undefined) {
        return i;
      } else {
        return i + t.decimal + r;
      }
    });
  } else {
    return e;
  }
}
var ps = new Map();
function ms(e) {
  if (translations) {
    return e
      .split(ls)
      .map((e) => (e.startsWith(`<`) ? e : e.replace(cs, fs)))
      .join(``);
  } else {
    return e;
  }
}
function hs(e) {
  if (!/[A-Za-z]/.test(e.replace(/<[^>]+>/g, ``))) {
    return ms(e);
  }
  let t = e.match(/^\s*/)[0];
  let n = e.match(/\s*$/)[0];
  let { key: r, values: i, tags: a } = us(e);
  if (!/[A-Za-z]{2}|\b[A-Za-z]\b/.test(r.replace(/<[^>]+>|\{t?\d+\}/g, ``))) {
    return ms(e);
  }
  if (es) {
    es.add(r);
  }
  if (!translations) {
    return e;
  }
  let o = translations.get(r);
  if (o === undefined) {
    return ms(e);
  } else {
    return (
      t + o.replace(/\{(t?)(\d+)\}/g, (e, t, n) => (t ? (a[Number(n)] ?? ``) : fs(i[Number(n)] ?? ``))) + n
    );
  }
}
export function translate(e) {
  if (e == null || (!translations && !es)) {
    return e;
  }
  let t = String(e);
  if (ps.has(t)) {
    return ps.get(t);
  }
  let n = hs(t);
  if (ps.size > 4000) {
    ps.clear();
  }
  ps.set(t, n);
  return n;
}
var gs = new Set([
  `b`,
  `i`,
  `em`,
  `strong`,
  `sub`,
  `sup`,
  `small`,
  `span`,
  `a`,
  `code`,
  `kbd`,
  `br`,
  `tspan`,
  `abbr`,
  `mark`,
  `u`,
  `s`,
  `q`,
  `output`,
]);
export function translateHtml(e) {
  if (e == null || (!translations && !es)) {
    return e;
  }
  let t = String(e);
  if (ps.has(t)) {
    return ps.get(t);
  }
  let n = ``;
  let r = ``;
  for (let e of t.split(ls)) {
    if (e) {
      if (e.startsWith(`<`)) {
        let t = e.match(/^<\/?\s*([a-zA-Z][\w-]*)/)?.[1]?.toLowerCase();
        if (t && gs.has(t)) {
          r += e;
          continue;
        }
        n += hs(r) + e;
        r = ``;
      } else {
        r += e;
      }
    }
  }
  n += hs(r);
  if (ps.size > 4000) {
    ps.clear();
  }
  ps.set(t, n);
  return n;
}
export function translateDocument(e = document) {
  for (let t of e.querySelectorAll(`[data-i18n]`)) {
    t.dataset.i18nEn ??= t.innerHTML;
    t.innerHTML = translate(t.dataset.i18nEn);
  }
  for (let t of e.querySelectorAll(`[data-i18n-attr]`)) {
    for (let e of t.dataset.i18nAttr.split(/\s+/)) {
      let n = `i18nEn${e.replace(/(^|-)(\w)/g, (e, t, n) => n.toUpperCase())}`;
      if (t.hasAttribute(e) || n in t.dataset) {
        t.dataset[n] ??= t.getAttribute(e);
        t.setAttribute(e, translate(t.dataset[n]));
      }
    }
  }
}
var ys = new WeakSet();
function bs(e, t, n = false) {
  if (!e) {
    return;
  }
  let r = Object.getOwnPropertyDescriptor(e, t);
  if (r?.get) {
    let i = r.get;
    Object.defineProperty(e, t, {
      get: () => {
        let t = i.call(e);
        if (typeof t == `string`) {
          if (n) {
            return translateHtml(t);
          } else {
            return translate(t);
          }
        } else {
          return t;
        }
      },
      enumerable: true,
      configurable: true,
    });
    return;
  }
  if (!r || typeof r.value != `string`) {
    return;
  }
  let i = r.value;
  Object.defineProperty(e, t, {
    get: () => (n ? translateHtml(i) : translate(i)),
    set: (e) => {
      i = e;
    },
    enumerable: true,
    configurable: true,
  });
}
function xs(e, t, n) {
  let r = e?.[t];
  if (typeof r == `function`) {
    e[t] = (...e) => n(r(...e));
  }
}
function Ss(e) {
  if (e && !ys.has(e)) {
    ys.add(e);
    bs(e, `label`);
    bs(e, `hint`);
    for (let t of e.options ?? []) {
      bs(t, `label`);
      if (typeof t.note == `function`) {
        xs(t, `note`, translate);
      } else {
        bs(t, `note`);
      }
    }
  }
}
function Cs(e) {
  if (!e) {
    return e;
  }
  let t = {
    ...e,
  };
  if (e.label?.text) {
    t.label = {
      ...e.label,
      text: translate(e.label.text),
    };
  }
  if (e.labels) {
    t.labels = e.labels.map((e) => ({
      ...e,
      text: translate(e.text),
    }));
  }
  return t;
}
export function registerLessonTranslations(e) {
  for (let t of e) {
    if (!ys.has(t)) {
      ys.add(t);
      bs(t, `title`);
      bs(t, `blurb`);
      for (let e of t.experiments) {
        for (let t of [`title`, `cardTitle`, `heading`, `lede`]) {
          bs(e, t);
        }
        for (let t of e.features ?? []) {
          bs(t, 1);
        }
        for (let t of e.params ?? []) {
          Ss(t);
        }
        for (let t of e.callouts ?? []) {
          bs(t, `title`);
          bs(t, `body`);
        }
        xs(e, `components`, (e) => e.map(([e, t, n]) => [e, translate(t), translate(n)]));
        xs(e, `maths`, translateHtml);
        xs(e, `schematic`, translateHtml);
        xs(e, `solve`, Cs);
      }
    }
  }
}

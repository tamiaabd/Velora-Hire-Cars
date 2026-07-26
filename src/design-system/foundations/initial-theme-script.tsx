import {
  PUBLIC_THEME_ATTRIBUTE,
  PUBLIC_THEME_COLOR_META_SELECTOR,
  PUBLIC_THEME_COLORS,
  PUBLIC_THEME_STORAGE_KEY,
} from "./theme-contract";

const initialThemeSource = `
(function () {
  try {
    var key = ${JSON.stringify(PUBLIC_THEME_STORAGE_KEY)};
    var preference = localStorage.getItem(key);
    if (preference !== "light" && preference !== "dark" && preference !== "system") {
      preference = "system";
    }
    var dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved = preference === "system" ? (dark ? "dark" : "light") : preference;
    var root = document.documentElement;
    root.setAttribute(${JSON.stringify(PUBLIC_THEME_ATTRIBUTE)}, resolved);
    root.style.colorScheme = resolved;
    var meta = document.querySelector(${JSON.stringify(PUBLIC_THEME_COLOR_META_SELECTOR)});
    if (meta) meta.setAttribute("content", resolved === "dark" ? ${JSON.stringify(PUBLIC_THEME_COLORS.dark)} : ${JSON.stringify(PUBLIC_THEME_COLORS.light)});
  } catch (_) {}
})();`;

export function InitialThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: initialThemeSource }} />;
}

export { initialThemeSource };

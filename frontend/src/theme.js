const KEY = "roommate_theme";

export const getTheme = () => localStorage.getItem(KEY) || "light";

export function applyTheme(theme = getTheme()) {
  localStorage.setItem(KEY, theme);
  const dark =
    theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
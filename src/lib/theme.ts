// Light and dark mode. The choice lives in a `dark` class on <html>; the
// colours themselves are in globals.css.
export const themeKey = "theme";

/** The page colour in each mode, for the phone browser's address bar. */
export const pageColor = { light: "#fafaf8", dark: "#181818" };

/**
 * Sets the mode before the first paint: the saved choice, else the device's.
 * It also adds the tag that tints a phone browser's address bar. That is done
 * here, not in Next's `viewport`, which resets it on every page change.
 */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${themeKey}")}catch(e){}var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches,m=document.createElement("meta");if(d)document.documentElement.classList.add("dark");m.name="theme-color";m.content=d?"${pageColor.dark}":"${pageColor.light}";document.head.appendChild(m)})()`;

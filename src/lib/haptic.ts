/**
 * One short haptic tap. Android browsers have the Vibration API. iPhones don't,
 * but Safari taps when a "switch" checkbox flips, so flip a hidden one there.
 * Laptops and desktops have no haptics a web page can reach: nothing happens.
 */
export function hapticTap() {
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(12);
    return;
  }
  const label = document.createElement("label");
  label.ariaHidden = "true";
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  document.head.append(label);
  label.click();
  label.remove();
}

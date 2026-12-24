/**
 * The opening runs once per tab. This script sits in <head>, so the cover is decided before the
 * first paint; without JavaScript there is no cover at all, and after 9 s it gives up by itself.
 */
export const INTRO_SCRIPT = `(function(){try{
if(matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("rivals-in"))return;
sessionStorage.setItem("rivals-in","1");
var d=document.documentElement;d.setAttribute("data-intro","");
d.style.setProperty("--cut-x",(65-30*innerHeight/Math.max(560,innerHeight-148))+"%");
setTimeout(function(){if(d.hasAttribute("data-intro")){d.removeAttribute("data-intro");dispatchEvent(new Event("rivals:in"))}},9000);
}catch(e){}})()`;

export const introOn = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-intro");

/** Runs `fn` when the page is actually visible: now, or the moment the cover is cut open. */
export function onEnter(fn: () => void) {
  if (!introOn()) { fn(); return () => {}; }
  window.addEventListener("rivals:in", fn, { once: true });
  return () => window.removeEventListener("rivals:in", fn);
}

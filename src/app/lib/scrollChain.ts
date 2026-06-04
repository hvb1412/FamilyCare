// Global wheel-chaining: when an inner scrollable container reaches its
// vertical boundary, forward remaining wheel delta to the page so users
// never feel trapped inside tables, lists, or overflow containers.
//
// Behaves like Notion / Linear / Jira / GitHub: smooth handoff between
// inner-scroll and page-scroll. Only triggers AT the boundary — normal
// in-container scrolling is untouched.

export function installScrollChain(): () => void {
  const EPS = 1;

  const isScrollableY = (el: Element): boolean => {
    if (!(el instanceof HTMLElement)) return false;
    const style = getComputedStyle(el);
    const oy = style.overflowY;
    if (oy !== "auto" && oy !== "scroll" && oy !== "overlay") return false;
    return el.scrollHeight - el.clientHeight > EPS;
  };

  const findScrollableY = (start: EventTarget | null): HTMLElement | null => {
    let node = start as Node | null;
    while (node && node instanceof Element) {
      if (isScrollableY(node)) return node as HTMLElement;
      node = node.parentNode;
    }
    return null;
  };

  const onWheel = (e: WheelEvent) => {
    if (e.deltaY === 0 || e.ctrlKey) return;
    const container = findScrollableY(e.target);
    if (!container) return;

    // Don't intercept if it's the document scroller — let the browser handle it.
    if (container === document.scrollingElement || container === document.documentElement || container === document.body) {
      return;
    }

    const atTop = container.scrollTop <= 0;
    const atBottom =
      container.scrollTop + container.clientHeight >= container.scrollHeight - EPS;

    const goingUp = e.deltaY < 0;
    const goingDown = e.deltaY > 0;

    if ((goingUp && atTop) || (goingDown && atBottom)) {
      // Container has nothing left to consume in this direction — chain to page.
      e.preventDefault();
      const pageScroller =
        (document.scrollingElement as HTMLElement | null) ||
        document.documentElement;
      pageScroller.scrollBy({ top: e.deltaY, left: 0, behavior: "auto" });
    }
  };

  document.addEventListener("wheel", onWheel, { passive: false });
  return () => document.removeEventListener("wheel", onWheel);
}

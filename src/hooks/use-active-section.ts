import { useEffect, useState } from "react";

/**
 * Scroll-spy for wiki-style "En esta página" lists: the active section is the last heading that
 * has scrolled past a line just under the sticky header (or the first one before any has).
 * Usage: const active = useActiveSection(["sobre", "ubicacion"]); <a aria-current={active === id}>
 *
 * Reads a handful of heading positions once per frame while scrolling. (An IntersectionObserver
 * band misses jumps, e.g. clicking a contents link, when no heading lands inside the band.)
 */
export function useActiveSection(ids: string[], offset = 120) {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join(",");

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top - offset <= 0) current = el.id;
        else break;
      }
      // At the very bottom, the last section wins even if its heading can't reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = els[els.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, offset]);

  return active;
}

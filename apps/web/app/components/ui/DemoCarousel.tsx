import { useEffect, useRef } from "react";
import type { DemoSite } from "~/content/types";
import styles from "./DemoCarousel.module.css";

/** Copies of the list in the track; one copy must be wider than the viewport for a seamless loop. */
const COPIES = 5;
/** Auto-scroll speed in px per second. */
const SPEED = 32;
/** How long to wait after the user lets go before auto-scroll resumes. */
const RESUME_MS = 1500;
/** Pointer travel (px) after which a mouse drag no longer counts as a click. */
const DRAG_SLOP = 6;

/**
 * Endless horizontal strip of demo thumbnails. It drifts left on its own, loops seamlessly,
 * and can be swiped (touch) or dragged (mouse). Only the first copy is exposed to assistive tech.
 */
export function DemoCarousel({
  items,
  hrefFor,
}: {
  items: DemoSite[];
  hrefFor: (d: DemoSite) => string;
}) {
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const track = el.firstElementChild as HTMLElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Width of one copy = offset of the first card of copy #2.
    let setWidth = 0;
    const measure = () => {
      const firstOfCopy2 = track.children[items.length] as HTMLElement | undefined;
      setWidth = firstOfCopy2 ? firstOfCopy2.offsetLeft - (track.children[0] as HTMLElement).offsetLeft : 0;
    };
    measure();
    el.scrollLeft = setWidth; // start inside copy #2 so dragging backwards also loops
    // Float accumulator: browsers round scrollLeft, so sub-pixel steps would be lost.
    let pos = el.scrollLeft;

    const wrap = () => {
      if (setWidth <= 0) return;
      if (el.scrollLeft >= setWidth * 2) el.scrollLeft -= setWidth;
      else if (el.scrollLeft < setWidth * 0.5) el.scrollLeft += setWidth;
    };

    let paused = false;
    let visible = true;
    let resumeTimer: number | undefined;
    const pause = () => {
      paused = true;
      window.clearTimeout(resumeTimer);
    };
    const resumeLater = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        paused = false;
        pos = el.scrollLeft;
      }, RESUME_MS);
    };

    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 64) : 0;
      last = now;
      if (!paused && visible && !document.hidden) {
        pos += (SPEED * dt) / 1000;
        if (setWidth > 0 && pos >= setWidth * 2) pos -= setWidth;
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduceMotion) raf = requestAnimationFrame(tick);

    // User scrolling (swipe momentum, wheel, drag): keep the loop seamless and track position.
    const onScroll = () => {
      wrap();
      if (paused) pos = el.scrollLeft;
    };

    // Mouse drag-to-scroll; touch uses native scrolling.
    let dragging = false;
    let moved = 0;
    let startX = 0;
    let startScroll = 0;
    const onPointerDown = (e: PointerEvent) => {
      pause();
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = 0;
      startX = e.clientX;
      startScroll = el.scrollLeft;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > DRAG_SLOP) {
        el.classList.add(styles.dragging);
        el.scrollLeft = startScroll - dx;
        wrap();
        startScroll = el.scrollLeft + dx;
      }
    };
    const endDrag = () => {
      if (dragging) {
        dragging = false;
        el.classList.remove(styles.dragging);
      }
    };
    // A drag shouldn't open the card link it ended on.
    const onClick = (e: MouseEvent) => {
      if (moved > DRAG_SLOP) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && pause();
    const onLeave = (e: PointerEvent) => {
      endDrag();
      if (e.pointerType === "mouse") resumeLater();
    };
    const onPointerUp = (e: PointerEvent) => {
      endDrag();
      if (e.pointerType !== "mouse") resumeLater();
    };
    const onWheel = () => {
      pause();
      resumeLater();
    };
    const onTouchEnd = () => resumeLater();
    const onFocusIn = () => pause();
    const onFocusOut = () => resumeLater();

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);

    const ro = new ResizeObserver(() => {
      const ratio = setWidth > 0 ? el.scrollLeft / setWidth : 1;
      measure();
      el.scrollLeft = ratio * setWidth;
      pos = el.scrollLeft;
    });
    ro.observe(track);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resumeTimer);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, [items.length]);

  const cards = Array.from({ length: COPIES }, (_, copy) =>
    items.map((d, i) => {
      const clone = copy > 0;
      return (
        <a
          key={`${copy}-${d.name}`}
          className={styles.card}
          href={hrefFor(d)}
          target="_blank"
          rel="noopener"
          draggable={false}
          aria-hidden={clone || undefined}
          tabIndex={clone ? -1 : undefined}
          data-tilt={(copy * items.length + i) % 2 ? "down" : "up"}
        >
          <img
            className={styles.shot}
            src={d.image}
            alt=""
            width={1280}
            height={800}
            loading={clone ? "lazy" : "eager"}
            decoding="async"
            draggable={false}
          />
          <span className={styles.meta}>
            <span className={styles.kind}>{d.kind}</span>
            <span className={styles.name}>{d.name}</span>
            <span className={styles.cta}>{d.cta}</span>
          </span>
        </a>
      );
    }),
  );

  return (
    <div ref={viewport} className={styles.viewport}>
      <div className={styles.track}>{cards}</div>
    </div>
  );
}

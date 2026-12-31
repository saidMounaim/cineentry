"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Poster from "@/components/shared/movie/poster";
import { cn } from "@/lib/utils";

interface QueueMovie {
  id: string;
  title: string;
  posterUrl: string | null;
  genre: string;
  duration: string;
  director: string;
  description: string;
}

// One stop per place in the queue, from -1 (just left) through 0 (front) to 5
// (arriving out of the dark). X, FEET and HEIGHT are fractions of the stage.
const X = [0.5, 0.57, 0.745, 0.86, 0.935, 0.985, 1.02];
const FEET = [1.25, 0.94, 0.84, 0.775, 0.73, 0.7, 0.68];
const HEIGHT = [1, 0.8, 0.6, 0.46, 0.36, 0.29, 0.23];
const DIM = [0, 0, 0.4, 0.6, 0.74, 0.84, 0.92];
const OPACITY = [0, 1, 1, 1, 1, 1, 0];
const SLOTS = X.length;

const wrap = (n: number, size: number) => ((n % size) + size) % size;

/** Where a poster stands, given how many places it is from the front. */
const toDepth = (offset: number, total: number) =>
  total > 1 ? wrap(offset + 1, total) - 1 : 0;

function place(depth: number): CSSProperties {
  const k = Math.min(SLOTS - 1, Math.max(0, depth + 1));
  const a = Math.floor(k);
  const b = Math.min(SLOTS - 1, a + 1);
  const mix = (stops: number[]) => stops[a] + (stops[b] - stops[a]) * (k - a);
  // The departing poster is gone by the halfway point, before it reaches the copy.
  const opacity = depth < 0 ? Math.max(0, 1 + depth * 2) : mix(OPACITY);

  return {
    transform: `translate(calc(${(mix(X) * 100).toFixed(2)}cqw - 50%), calc(${(
      mix(FEET) * 100
    ).toFixed(2)}cqh - 100%)) scale(${(mix(HEIGHT) / 0.8).toFixed(4)})`,
    opacity: opacity.toFixed(3),
    zIndex: 100 - Math.round(depth * 10),
    visibility: opacity < 0.01 ? "hidden" : "visible",
    ["--dim" as string]: mix(DIM).toFixed(3),
  };
}

const PosterQueue = ({ movies }: { movies: QueueMovie[] }) => {
  const count = movies.length;
  // Repeat short programmes so the queue always reaches the back of the room.
  const copies = count > 1 ? Math.ceil(SLOTS / count) : 1;
  const queue = Array.from({ length: copies }, () => movies).flat();
  const total = queue.length;

  const [active, setActive] = useState(0);
  const items = useRef<(HTMLAnchorElement | null)[]>([]);
  const position = useRef(0);
  const target = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const depthOf = useCallback(
    (index: number) => toDepth(index - position.current, total),
    [total]
  );

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      const gap = target.current - position.current;
      const done = calm || Math.abs(gap) < 0.0005;
      position.current = done
        ? target.current
        : position.current + gap * (1 - Math.exp(-dt * 0.0072));

      items.current.forEach((el, i) => {
        if (!el) return;
        const { ["--dim" as keyof CSSProperties]: dim, ...style } = place(
          depthOf(i)
        );
        Object.assign(el.style, style);
        el.style.setProperty("--dim", String(dim));
      });

      if (!done || drag.current) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [depthOf]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const goTo = (next: number) => {
    target.current = next;
    setActive(wrap(next, count));
    run();
  };
  const move = (by: number) => goTo(Math.round(target.current) + by);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (count < 2 || e.button !== 0) return;
    drag.current = { x: e.clientX, from: target.current, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      run();
    }
    target.current =
      d.from - dx / Math.max(140, e.currentTarget.clientWidth * 0.18);
  };

  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) goTo(Math.round(target.current));
  };

  // The front poster is a link; any other poster steps up to the front.
  const onPosterClick = (e: MouseEvent, index: number) => {
    const steps = Math.round(depthOf(index));
    if (dragged.current || steps !== 0) e.preventDefault();
    if (!dragged.current && steps !== 0) move(steps);
  };

  return (
    <section
      aria-labelledby="now-showing"
      className="relative isolate overflow-hidden lg:h-[calc(100svh-4rem)] lg:max-h-[960px] lg:min-h-[600px]"
    >
      <div
        aria-hidden="true"
        className={cn(
          "queue-stage relative -ml-[12%] h-[52svh] min-h-[340px] w-[112%] select-none lg:absolute lg:inset-0 lg:ml-0 lg:h-full lg:w-full",
          count > 1 && "cursor-grab active:cursor-grabbing"
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => !drag.current?.moved && (drag.current = null)}
      >
        {queue.map((movie, i) => (
          <Link
            key={`${movie.id}-${i}`}
            ref={(el) => {
              items.current[i] = el;
            }}
            href={`/movie/${movie.id}`}
            tabIndex={-1}
            draggable={false}
            onClick={(e) => onPosterClick(e, i)}
            className="queue-poster"
            style={place(toDepth(i, total))}
          >
            <Poster
              title={movie.title}
              posterUrl={movie.posterUrl}
              sizes="(min-width: 1024px) 480px, 60vw"
              priority={i < 2}
              decorative
              className="h-full"
            />
          </Link>
        ))}
      </div>

      <div className="pointer-events-none relative z-[200] mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 pb-12 pt-6 sm:px-8 lg:px-12 lg:py-12">
        <h1 id="now-showing" className="text-lg font-medium lg:text-xl">
          Now showing at Cineentry
        </h1>

        <div className="mt-5 lg:mt-0 lg:w-[36%]">
          <div className="grid" aria-live="polite">
            {movies.map((movie, i) => (
              <div
                key={movie.id}
                inert={i !== active}
                className={cn(
                  "col-start-1 row-start-1 flex flex-col justify-end transition-[opacity,transform] duration-500 ease-out",
                  i === active
                    ? "pointer-events-auto opacity-100 delay-100"
                    : "translate-y-3 opacity-0 duration-200"
                )}
              >
                <h2
                  className={cn(
                    "display",
                    movie.title.length > 18
                      ? "text-[clamp(2.75rem,5vw,5rem)]"
                      : "text-[clamp(3.75rem,8vw,8rem)]"
                  )}
                >
                  {movie.title}
                </h2>
                <p className="mt-5 text-sm font-medium">
                  <span className="capitalize">{movie.genre}</span>,{" "}
                  {movie.duration}, directed by {movie.director}
                </p>
                <p className="mt-3 line-clamp-3 max-w-md leading-relaxed text-muted-foreground">
                  {movie.description}
                </p>
                <Button asChild size="lg" className="mt-7 self-start">
                  <Link href={`/movie/${movie.id}`}>See showtimes</Link>
                </Button>
              </div>
            ))}
          </div>

          {count > 1 && (
            <div className="pointer-events-auto mt-6 flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous film"
                onClick={() => move(-1)}
              >
                <ArrowLeft />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next film"
                onClick={() => move(1)}
              >
                <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PosterQueue;

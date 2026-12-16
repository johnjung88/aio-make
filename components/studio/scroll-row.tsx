"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollRow({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className: string;
  label: string;
}) {
  const row = useRef<HTMLUListElement>(null);
  const [dots, setDots] = useState({ count: 0, active: 0 });
  const count = Children.count(children);

  useEffect(() => {
    const node = row.current;
    if (!node) return;
    const update = () => {
      const max = node.scrollWidth - node.clientWidth;
      const first = node.children[0] as HTMLElement | undefined;
      const second = node.children[1] as HTMLElement | undefined;
      const step = first && second ? second.offsetLeft - first.offsetLeft : 0;
      const count = max > 2 && step > 0 ? Math.ceil(max / step) + 1 : 0;
      const active = count
        ? Math.min(count - 1, Math.round((node.scrollLeft / max) * (count - 1)))
        : 0;
      setDots((previous) =>
        previous.count === count && previous.active === active
          ? previous
          : { count, active },
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    node.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [count]);

  if (!count) return null;
  return (
    <>
      <ul className={className + " scroller"} aria-label={label} ref={row}>
        {children}
      </ul>
      {dots.count > 1 && (
        <div className="dots" aria-hidden="true">
          {Array.from({ length: dots.count }, (_, index) => (
            <i
              className={dots.active === index ? "on" : undefined}
              key={index}
            />
          ))}
        </div>
      )}
    </>
  );
}

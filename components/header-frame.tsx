"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function HeaderFrame({
  brand,
  tools,
  links,
}: {
  brand: ReactNode;
  tools: ReactNode;
  links: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(true);

  useLayoutEffect(() => {
    const hostEl = host.current;
    const brandEl = brandRef.current;
    const toolsEl = toolsRef.current;
    const linksEl = linksRef.current;
    if (!hostEl || !brandEl || !toolsEl || !linksEl) return;

    const update = () => {
      const style = getComputedStyle(hostEl);
      const available =
        hostEl.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const needed = brandEl.offsetWidth + linksEl.scrollWidth + toolsEl.offsetWidth + 32;
      setStacked((current) => (current ? needed > available - 24 : needed > available - 8));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(hostEl);
    observer.observe(linksEl);
    document.fonts?.ready.then(update).catch(() => undefined);
    return () => observer.disconnect();
  }, []);

  const navClass = stacked
    ? "mt-2 flex flex-wrap gap-x-4 gap-y-2 overflow-x-auto text-sm text-[#6e6e73]"
    : "flex min-w-0 flex-1 flex-nowrap gap-x-4 text-sm text-[#6e6e73]";

  return (
    <div ref={host} className="relative mx-auto max-w-5xl px-4 py-3 sm:px-5">
      <div inert aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 h-0 overflow-hidden">
        <div ref={linksRef} className="flex w-max gap-x-4 text-sm">
          {links}
        </div>
      </div>
      <div className={stacked ? "flex items-center justify-between gap-4" : "flex items-center gap-x-4"}>
        <div ref={brandRef} className="shrink-0">
          {brand}
        </div>
        {stacked ? null : (
          <nav data-header-nav className={navClass}>
            {links}
          </nav>
        )}
        <div ref={toolsRef} data-header-tools className="flex shrink-0 items-center">
          {tools}
        </div>
      </div>
      {stacked ? (
        <nav data-header-nav className={navClass}>
          {links}
        </nav>
      ) : null}
    </div>
  );
}

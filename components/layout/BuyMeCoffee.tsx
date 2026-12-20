"use client";

import Script from "next/script";
import { useRef } from "react";

declare global {
  interface Window {
    bmcBtnWidget?: (
      text: string,
      slug: string,
      color: string,
      emoji: string,
      font: string,
      fontColor: string,
      outlineColor: string,
      coffeeColor: string,
    ) => string;
  }
}

/**
 * Buy Me a Coffee button, pinned bottom-right. The vendor script normally renders itself with
 * document.writeln, which does nothing when the script is injected after page load. So we load it
 * without its `data-name` marker (it then only exposes `window.bmcBtnWidget`) and render the
 * returned markup into our own fixed container.
 */
export function BuyMeCoffee() {
  const ref = useRef<HTMLDivElement>(null);

  const render = () => {
    if (!ref.current || !window.bmcBtnWidget) return;
    ref.current.innerHTML = window.bmcBtnWidget(
      "Buy me a coffee",
      "lahcen1",
      "#BD5FFF",
      "☕",
      "Cookie",
      "#ffffff",
      "#000000",
      "#FFDD00",
    );
  };

  return (
    <>
      <div ref={ref} className="bmc-floating" />
      <Script
        id="bmc-widget"
        src="https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js"
        strategy="afterInteractive"
        onLoad={render}
        onReady={render}
      />
    </>
  );
}

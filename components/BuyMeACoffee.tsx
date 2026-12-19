"use client";

import Script from "next/script";

/**
 * Buy Me a Coffee floating button (bottom-right). The widget only builds itself on
 * DOMContentLoaded/load, which has already fired when next/script injects it, so we
 * re-dispatch the event once it loads. Must be a Client Component because of `onLoad`.
 */
export function BuyMeACoffee() {
  return (
    <Script
      id="bmc-widget"
      src="https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js"
      strategy="afterInteractive"
      data-name="bmc-button"
      data-slug="everyutili"
      data-color="#BD5FFF"
      data-emoji=""
      data-font="Cookie"
      data-text="Buy me a coffee"
      data-outline-color="#000000"
      data-font-color="#ffffff"
      data-coffee-color="#FFDD00"
      onLoad={() => {
        window.dispatchEvent(new Event("DOMContentLoaded"));
      }}
    />
  );
}

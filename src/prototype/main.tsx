import React from "react";
import ReactDOM from "react-dom/client";
import "../index.css";
import "./prototype.css";
import "./_tools/review-tools.css";
import { FrameAgent } from "./_tools/FrameAgent";
import { partsFromReport } from "./_tools/inspect";
import { Shell } from "./_tools/Shell";
import { PrototypeApp } from "./PrototypeApp";
import { reviewConfig } from "./review.config";

// Three ways to open the same page:
//   #plain  the prototype alone (demos, screenshots, automatic checks)
//   #frame  the prototype inside the review tools' phone-sized frame
//   (none)  the review tools: around a frame on a wide window, over the screen on a phone
// The Inspector shows the parts described in the general report's data; until report.json
// is written, the Inspect button stays hidden
const reportFile = Object.values(
  import.meta.glob<{ default: Parameters<typeof partsFromReport>[0] }>("./report.json", { eager: true }),
)[0];
const parts = reportFile ? partsFromReport(reportFile.default) : [];
const hash = location.hash;
// Anything wider than a phone gets the resizable frame; the page decides once, when it loads.
// The frame loads this same page again, which needs a real address: a viewer that shows the file
// from memory (the Teams file preview) gets the tools over the screen instead, as on a phone.
const canFrame = /^(https?|file):$/.test(location.protocol);
const wide = canFrame && window.matchMedia("(min-width: 30rem)").matches;

let app: React.ReactNode;
if (hash === "#plain") {
  app = <PrototypeApp />;
} else if (hash === "#frame") {
  app = (
    <>
      <PrototypeApp />
      <FrameAgent framed parts={parts} />
    </>
  );
} else if (wide) {
  app = <Shell config={reviewConfig} framed parts={parts} />;
} else {
  app = (
    <>
      <PrototypeApp />
      <FrameAgent framed={false} parts={parts} />
      <Shell config={reviewConfig} framed={false} parts={parts} />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>{app}</React.StrictMode>,
);

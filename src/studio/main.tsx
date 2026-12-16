import React from "react";
import ReactDOM from "react-dom/client";
import "./studio.css";
import { Studio } from "./Studio";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Studio />
  </React.StrictMode>,
);

// Lets Chrome and Edge offer "Install as app"
if ("serviceWorker" in navigator && import.meta.env.VITE_STUDIO_STATIC !== "1") {
  navigator.serviceWorker.register("/studio-sw.js").catch(() => undefined);
}

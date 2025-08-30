// index.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter } from "react-router-dom";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);

console.log("Environment:", import.meta.env.MODE, "Is Production:", import.meta.env.PROD);
if (import.meta.env.PROD) {
  import("virtual:pwa-register")
    .then(({ registerSW }) => {
      console.log("Attempting to register service worker...");
      const updateSW = registerSW({
        onNeedRefresh() {
          console.log("New content available, prompting refresh...");
          if (confirm("New version available. Refresh?")) {
            updateSW(true);
          }
        },
        onOfflineReady() {
          console.log("App ready to work offline ✅");
        },
        onRegistered() {
          console.log("Service worker registered successfully ✅");
        },
        onRegisterError(error) {
          console.log("Service worker registration failed:", error);
        },
      });
    })
    .catch((error) => {
      console.log("PWA module import failed:", error);
    });
}
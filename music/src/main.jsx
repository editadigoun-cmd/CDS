import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const rootElement = document.getElementById("root");

function showStartupError(error) {
  console.error("CDS Music startup error:", error);
  rootElement.innerHTML = `
    <main style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#080d18;color:#edf2fb;font-family:system-ui,sans-serif">
      <section style="max-width:560px;width:100%;padding:28px;border:1px solid #34415b;border-radius:18px;background:#101827">
        <div style="color:#a7a0ff;font-size:12px;font-weight:700;letter-spacing:.15em">CDS MUSIC</div>
        <h1 style="font-size:25px;margin:14px 0 8px">Le studio rencontre un problème de démarrage.</h1>
        <p style="color:#aab7cb;line-height:1.6;font-size:14px">Le chargement de l’application a échoué. Actualisez la page dans quelques instants. Si le problème persiste, contactez l’assistance CDS.</p>
        <button onclick="location.reload()" style="margin-top:12px;border:0;border-radius:9px;padding:12px 18px;background:#8290ff;color:white;font-weight:700">Réessayer</button>
        <details style="margin-top:18px;color:#8292aa;font-size:11px"><summary>Détails techniques</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;color:#ffb5b5"></pre></details>
      </section>
    </main>`;
  const pre = rootElement.querySelector("pre");
  if (pre) pre.textContent = String(error?.stack || error?.message || error);
}

if (!rootElement) {
  document.body.innerHTML = '<p style="padding:24px;color:white;background:#080d18">CDS Music : élément principal introuvable.</p>';
} else {
  rootElement.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;background:#080d18;color:#aebcf2;font:14px system-ui">Chargement de CDS Music…</div>';
  // Retire les anciens caches PWA susceptibles de servir une version périmée.
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations()
      .then(registrations => Promise.all(registrations.map(registration => registration.unregister())))
      .catch(() => {});
  }
  if ("caches" in window) {
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("cds-music-")).map(key => caches.delete(key)))).catch(() => {});
  }

  import("./App.jsx")
    .then(({ default: App }) => {
      createRoot(rootElement).render(
        <React.StrictMode><App /></React.StrictMode>
      );
    })
    .catch(showStartupError);
}

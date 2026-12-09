import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const rootElement = document.getElementById("root");

class StartupErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("CDS Music render error:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#080d18",color:"#edf2fb",fontFamily:"system-ui,sans-serif"}}>
          <section style={{maxWidth:560,width:"100%",padding:28,border:"1px solid #34415b",borderRadius:18,background:"#101827"}}>
            <div style={{color:"#a7a0ff",fontSize:12,fontWeight:700,letterSpacing:".15em"}}>CDS MUSIC</div>
            <h1 style={{fontSize:25,margin:"14px 0 8px"}}>Une erreur empêche l’affichage du studio.</h1>
            <p style={{color:"#aab7cb",lineHeight:1.6,fontSize:14}}>Le chargement a commencé, mais un composant a rencontré une erreur. Les détails ci-dessous permettront de corriger précisément le problème.</p>
            <pre style={{marginTop:18,padding:14,whiteSpace:"pre-wrap",overflowWrap:"anywhere",borderRadius:9,background:"#080d18",color:"#ffb5b5",fontSize:11}}>{String(this.state.error?.stack || this.state.error?.message || this.state.error)}</pre>
            <button onClick={() => location.reload()} style={{marginTop:12,border:0,borderRadius:9,padding:"12px 18px",background:"#8290ff",color:"white",fontWeight:700}}>Réessayer</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

if (!rootElement) {
  document.body.innerHTML = '<p style="padding:24px;color:white;background:#080d18">CDS Music : élément principal introuvable.</p>';
} else {
  rootElement.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;background:#080d18;color:#aebcf2;font:14px system-ui">Chargement de CDS Music…</div>';

  // Écarte les anciennes versions PWA qui peuvent conserver un écran périmé.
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
        <React.StrictMode>
          <StartupErrorBoundary><App /></StartupErrorBoundary>
        </React.StrictMode>
      );
    })
    .catch(error => {
      console.error("CDS Music import error:", error);
      rootElement.textContent = "CDS Music : impossible de charger le module principal. " + String(error?.message || error);
      rootElement.style.cssText = "min-height:100vh;padding:28px;background:#080d18;color:#ffb5b5;font:14px system-ui";
    });
}

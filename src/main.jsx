import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

class VeltrioErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("Erreur de rendu Veltrio:", error); }
  render() {
    if (this.state.failed) return <main className="runtime-error"><div><h1>Veltrio rencontre un problème</h1><p>Une erreur a empêché l’affichage de la page. Recharge le site. Si le problème continue, contacte le support avec la console du navigateur.</p><button onClick={() => window.location.reload()}>Recharger Veltrio</button></div></main>;
    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode><VeltrioErrorBoundary><App /></VeltrioErrorBoundary></React.StrictMode>
);

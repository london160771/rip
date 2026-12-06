import "./polyfills.js";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { AuthProvider } from "./auth/AuthProvider.jsx";
import "./styles.css";
import { WalletProviders } from "./wallet/WalletProviders.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <WalletProviders>
      <AuthProvider>
        <App />
      </AuthProvider>
    </WalletProviders>
  </StrictMode>,
);

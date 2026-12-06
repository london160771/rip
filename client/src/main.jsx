import "./polyfills.js";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App.jsx";
import { AuthProvider } from "./auth/AuthProvider.jsx";
import "./styles.css";
import { WalletProviders } from "./wallet/WalletProviders.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <WalletProviders>
        <AuthProvider>
          <App />
        </AuthProvider>
      </WalletProviders>
    </BrowserRouter>
  </StrictMode>,
);

import { Header } from "./components/Header.jsx";
import { ModeBanner } from "./components/ModeBanner.jsx";
import { useServerMode } from "./hooks/useServerMode.js";
import { HomePage } from "./pages/HomePage.jsx";

export function App() {
  const { mode, error } = useServerMode();
  return (
    <div className="app">
      <ModeBanner mode={mode} error={error} />
      <Header />
      <HomePage />
    </div>
  );
}

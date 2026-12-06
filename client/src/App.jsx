import { useAuth } from "./auth/authContext.js";
import { Header } from "./components/Header.jsx";
import { ModeBanner } from "./components/ModeBanner.jsx";
import { GuideModal } from "./guide/GuideModal.jsx";
import { useGuide } from "./guide/useGuide.js";
import { useServerMode } from "./hooks/useServerMode.js";
import { HomePage } from "./pages/HomePage.jsx";

export function App() {
  const { mode, error } = useServerMode();
  const { user, markGuideDone } = useAuth();
  const guide = useGuide({ userGuideDone: Boolean(user?.guideDone), onDone: markGuideDone });
  return (
    <div className="app">
      <ModeBanner mode={mode} error={error} />
      <Header onOpenGuide={guide.open} />
      <HomePage />
      {guide.isOpen && <GuideModal onClose={guide.close} />}
    </div>
  );
}

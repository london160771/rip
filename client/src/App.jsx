import { EXPECTED_SERVER_MODE } from "./config.js";
import { Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/authContext.js";
import { CollectionPage } from "./collection/CollectionPage.jsx";
import { Footer } from "./components/Footer.jsx";
import { Header } from "./components/Header.jsx";
import { DocsPage } from "./docs/DocsPage.jsx";
import { ModeBanner } from "./components/ModeBanner.jsx";
import { GuideModal } from "./guide/GuideModal.jsx";
import { useGuide } from "./guide/useGuide.js";
import { JudgePage } from "./judge/JudgePage.jsx";
import { LeaderboardPage } from "./leaderboard/LeaderboardPage.jsx";
import { PackPage } from "./packs/PackPage.jsx";
import { loadPack } from "./packs/packStorage.js";
import { HomePage } from "./pages/HomePage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import { bannerMode } from "./server/bannerMode.js";
import { ServerModeContext } from "./server/serverModeContext.js";
import { useServerMode } from "./server/useServerMode.js";

const PACK_PATH = /^\/pack\/([^/]+)$/;

function isPracticeView(pathname) {
  if (pathname === "/judge") return true;
  const packId = PACK_PATH.exec(pathname)?.[1];
  return Boolean(packId) && loadPack(packId)?.pack.kind !== "real";
}

export function App() {
  const server = useServerMode();
  const { pathname } = useLocation();
  const { user, markGuideDone } = useAuth();
  const guide = useGuide({ userGuideDone: Boolean(user?.guideDone), onDone: markGuideDone });
  return (
    <ServerModeContext.Provider value={server}>
      <div className="app">
        <ModeBanner mode={bannerMode(server.mode ?? EXPECTED_SERVER_MODE, isPracticeView(pathname))} error={server.error} />
        <Header onOpenGuide={guide.open} />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pack/:id" element={<PackPage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/judge" element={<JudgePage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Footer />
        {guide.isOpen && <GuideModal onClose={guide.close} />}
      </div>
    </ServerModeContext.Provider>
  );
}

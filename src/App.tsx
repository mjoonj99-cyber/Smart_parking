import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { SiteLangProvider } from "./i18n/site";
import { Navbar, Footer, PageShell } from "./site/components/Layout";
import Home from "./site/pages/Home";

const Algorithms = lazy(() => import("./site/pages/Algorithms"));
const Dataset = lazy(() => import("./site/pages/Dataset"));
const Results = lazy(() => import("./site/pages/Results"));
const LiveDemo = lazy(() => import("./site/pages/LiveDemo"));
const About = lazy(() => import("./site/pages/About"));
const StandaloneApp = lazy(() => import("./site/pages/StandaloneApp"));

function Animated() {
  const loc = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/algorithms" element={<Algorithms />} />
            <Route path="/dataset" element={<Dataset />} />
            <Route path="/results" element={<Results />} />
            <Route path="/demo" element={<LiveDemo />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function Shell() {
  const loc = useLocation();
  // #/app = the phone app alone, full screen (QR code and home-screen icon)
  if (loc.pathname === "/app") {
    return <Suspense fallback={null}><StandaloneApp /></Suspense>;
  }
  return (
    <>
      <Navbar />
      <PageShell><Animated /></PageShell>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <SiteLangProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </SiteLangProvider>
  );
}

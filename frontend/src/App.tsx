import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Studio from './pages/Studio';
import ImageGen from './pages/ImageGen';
import VideoGen from './pages/VideoGen';
import MotionGen from './pages/MotionGen';
import Pricing from './pages/Pricing';
import Auth from './pages/Auth';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

const hideFooter = ['/login', '/register'];

export default function App() {
  const location = useLocation();
  const showFooter = !hideFooter.includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
            <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
            <Route path="/studio" element={<PageTransition><Studio /></PageTransition>} />
            <Route path="/generate/image" element={<PageTransition><ImageGen /></PageTransition>} />
            <Route path="/generate/video" element={<PageTransition><VideoGen /></PageTransition>} />
            <Route path="/generate/motion" element={<PageTransition><MotionGen /></PageTransition>} />
            <Route path="/pricing" element={<PageTransition><Pricing /></PageTransition>} />
            <Route path="/login" element={<PageTransition><Auth /></PageTransition>} />
            <Route path="/register" element={<PageTransition><Auth /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      </main>
      {showFooter && <Footer />}
    </div>
  );
}

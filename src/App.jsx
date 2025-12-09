import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "react-query";
import { Toaster } from "react-hot-toast";
import { Scroll } from "lucide-react";

// Components
import Header from "./components/Header";
import Footer from "./components/Footer";
import LoadingSpinner from "./components/LoadingSpinner";

// Pages
import HomePage from "./pages/HomePage";
import StatesPage from "./pages/StatesPage";
import HeritagePage from "./pages/HeritagePage";
import HeritageDetailPage from "./pages/HeritageDetailPage";
import FestivalsPage from "./pages/FestivalsPage";
import ArtsPage from "./pages/ArtsPage";
import HiddenGemsPage from "./pages/HiddenGemsPage";
import QuizPage from "./pages/QuizPage";
import ChatPage from "./pages/ChatPage";
import MapPage from "./pages/MapPage";
import AccountPage from "./pages/AccountPage";
import UploadPage from "./pages/UploadPage";
import TourPage360 from "./pages/TourPage360"; // Adjust path as per your structure
import StoryTellingPage from "./pages/StoryTellingPage";
// Hooks and Utils
import { useAuth } from "./hooks/useAuth";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  heritageData,
  festivalsData,
  artsData,
  statesData,
  hiddenGemsData,
} from "./utils/data";

const dummyUser = {
  id: "550e8400-e29b-41c4-a716-446655440000", // valid UUID string
  name: "Heritage Explorer",
  email: "explorer@bharatverse.com",
};

// Create react-query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes stale time
      cacheTime: 10 * 60 * 1000, // 10 minutes cache time
    },
  },
});

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // User authentication management
  const { user, login, logout, isAuthenticated } = useAuth();

  // User bookmarks saved in localStorage
  const [bookmarks, setBookmarks] = useLocalStorage(
    "bharatverse_bookmarks",
    []
  );

  // User progress saved in localStorage
  const [userProgress, setUserProgress] = useLocalStorage(
    "bharatverse_progress",
    {
      sitesVisited: [],
      quizzesTaken: [],
      badgesEarned: [],
      totalPoints: 0,
    }
  );

  // App initialization logic with simulated loading and auto-login
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await new Promise((res) => setTimeout(res, 2000)); // Simulate loading
        login(dummyUser); // Always log in as dummy user for now
      } catch (error) {
        console.error("App initialization failed:", error);
      } finally {
        setIsLoading(false);
      }
    };
    initializeApp();
  }, [login]);

  // Handle page changes including selected item, scroll to top smoothly
  const handlePageChange = (page, item = null) => {
    setCurrentPage(page);
    setSelectedItem(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Add an item to bookmarks if not already present
  const addBookmark = (item) => {
    if (!bookmarks.find((b) => b.id === item.id && b.type === item.type)) {
      const newBookmarks = [
        ...bookmarks,
        { ...item, bookmarkedAt: new Date().toISOString() },
      ];
      setBookmarks(newBookmarks);
      return true;
    }
    return false;
  };

  // Remove an item from bookmarks
  const removeBookmark = (itemId, itemType) => {
    const filtered = bookmarks.filter(
      (b) => !(b.id === itemId && b.type === itemType)
    );
    setBookmarks(filtered);
  };

  // Check if an item is bookmarked
  const isBookmarked = (itemId, itemType) => {
    return bookmarks.some((b) => b.id === itemId && b.type === itemType);
  };

  // Update user progress state
  const updateProgress = (type, data) => {
    setUserProgress((prev) => ({
      ...prev,
      [type]: Array.isArray(prev[type])
        ? [...prev[type], data]
        : typeof prev[type] === "number"
          ? prev[type] + data
          : data,
    }));
  };

  // Renders the current page based on currentPage and selectedItem
  const renderCurrentPage = () => {
    const pageProps = {
      user,
      isAuthenticated,
      bookmarks,
      addBookmark,
      removeBookmark,
      isBookmarked,
      searchQuery,
      onSearchChange: setSearchQuery,
      onPageChange: handlePageChange,
      selectedItem,
      updateProgress,
      userProgress,
    };

    switch (currentPage) {
      case "home":
        return <HomePage {...pageProps} />;
      case "360tour":
        return <TourPage360 {...pageProps} onPageChange={handlePageChange} />;

      case "states":
        return <StatesPage {...pageProps} states={statesData} />;
      case "heritage":
        return selectedItem ? (
          <HeritageDetailPage {...pageProps} item={selectedItem} />
        ) : (
          <HeritagePage {...pageProps} />
        );
      case "festivals":
        return <FestivalsPage {...pageProps} />;
      case "arts":
        return <ArtsPage {...pageProps} />;
      case "gems":
        return <HiddenGemsPage {...pageProps} />;
      case "quiz":
        return <QuizPage {...pageProps} />;
      case "chat":
        return <ChatPage {...pageProps} />;
      case "map":
        return <MapPage {...pageProps} />;
      case "account":
        return <AccountPage {...pageProps} />;
      case "upload":
        return <UploadPage {...pageProps} />;
      case "story":
        return <StoryTellingPage onBack={() => handlePageChange("home")} />;
      default:
        return <HomePage {...pageProps} />;
    }
  };

  // Show loading screen while initializing app
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-tr from-yellow-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
              <span className="text-white text-4xl">🕌</span>
            </div>
            <h1 className="text-4xl font-heritage font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-red-500">
              BharatVerse
            </h1>
            <p className="text-gray-600 mt-2">Loading India's Heritage...</p>
          </div>
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50">
        <Header
          currentPage={currentPage}
          onPageChange={handlePageChange}
          user={user}
          isAuthenticated={isAuthenticated}
          onLogin={login}
          onLogout={logout}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <main className="min-h-screen pt-17">{renderCurrentPage()}</main>
        <Footer />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#fff",
              color: "#374151",
              boxShadow:
                "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              borderRadius: "12px",
              padding: "16px",
            },
            success: {
              style: { borderLeft: "4px solid #10b981" },
            },
            error: {
              style: { borderLeft: "4px solid #ef4444" },
            },
          }}
        />
        {/* ✨ CHRONICLES OF BHARAT STORY BUTTON - The Portal to History ✨ */}
        {(currentPage !== "story") && (
          <button
            onClick={() => handlePageChange("story")}
            className="story-trigger group relative z-[9999] outline-none focus:outline-none focus:ring-0"
            title="Chronicles of Bharat - Interactive Stories"
          >
            {/* 1. Deep  Aura (Background) */}
            <div className="absolute inset-0 rounded-full bg-indigo-600 blur-[60px] opacity-20 group-hover:opacity-50 transition-all duration-1000 animate-pulse-slow"></div>

            {/* 2. Rotating Starburst Aura */}
            <div className="absolute -inset-4 opacity-0 group-hover:opacity-30 transition-opacity duration-700 animate-spin-slower pointer-events-none">
              <svg viewBox="0 0 100 100" className="w-full h-full text-indigo-400 fill-current">
                <path d="M50 0 L55 40 L95 50 L55 60 L50 100 L45 60 L5 50 L45 40 Z" />
              </svg>
            </div>

            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* 3. Outer Ring - Dashed Gold */}
              <div className="absolute inset-0 border-[1.5px] border-dashed border-amber-500/30 rounded-full w-full h-full animate-spin-slow group-hover:border-amber-500/60 transition-colors"></div>

              {/* 4. Middle Magic Ring - Reverse */}
              <div className="absolute inset-1 border border-indigo-400/40 rounded-full w-[calc(100%-8px)] h-[calc(100%-8px)] m-auto animate-spin-slow-reverse box-border border-t-transparent border-r-transparent"></div>

              {/* 5. Inner Pulsing Ring */}
              <div className="absolute inset-3 rounded-full border border-purple-300/20 animate-ping-slow"></div>

              {/* 6. Main Orb */}
              <div className="relative w-20 h-20 rounded-full bg-[#1a103c] shadow-[0_0_50px_rgba(0,0,0,0.5)] border-2 border-amber-500/40 flex flex-col items-center justify-center transform group-hover:scale-110 group-active:scale-95 transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) overflow-hidden z-20 group-hover:border-amber-400 group-hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]">

                {/* Rich Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-[#2a1b4e] to-[#1a103c]"></div>

                {/* Animated Liquid Overlay */}
                <div className="absolute inset-0 opacity-30 mix-blend-overlay animate-liquid-flow" style={{ backgroundImage: 'radial-gradient(circle at 50% 120%, #a855f7 10%, transparent 50%)' }}></div>

                {/* Pattern */}
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#fbbf24 1px, transparent 1px)', backgroundSize: '8px 8px' }}></div>

                {/* Shine */}
                <div className="absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-10 left-full animate-shine" />

                {/* Icon */}
                <div className="relative z-20 animate-float mb-1">
                  <Scroll size={28} className="text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] group-hover:text-amber-400 transition-colors duration-300" strokeWidth={1.5} />
                </div>

                {/* Text */}
                <span className="relative z-20 font-cinzel text-[8px] text-amber-100/90 tracking-[0.2em] uppercase font-bold group-hover:text-white transition-colors drop-shadow-md">Stories</span>

                {/* Sparkles */}
                <div className="sparkle s1"></div>
                <div className="sparkle s2"></div>
              </div>

              {/* 7. Orbiting Satellite */}
              <div className="absolute inset-[-6px] animate-orbit pointer-events-none">
                <div className="w-2.5 h-2.5 rounded-full bg-indigo-300 shadow-[0_0_10px_2px_rgba(165,180,252,0.8)] absolute top-1/2 -left-[5px] transform -translate-y-1/2"></div>
              </div>
            </div>
          </button>
        )}

        {/* 🎨 Advanced CSS for the Button */}
        <style>{`
          .font-cinzel { font-family: 'Cinzel', serif; }
          
          .story-trigger {
            position: fixed;
            bottom: 40px;
            right: 40px;
            z-index: 9999;
            cursor: pointer;
            transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          }
          
          .story-trigger:hover {
            transform: translateY(-5px);
          }
          
          /* Advanced Animations */
          @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
           @keyframes spin-slower {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          @keyframes spin-slow-reverse {
            from { transform: rotate(360deg); }
            to { transform: rotate(0deg); }
          }
          
          @keyframes orbit {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          .animate-spin-slow { animation: spin-slow 10s linear infinite; }
          .animate-spin-slower { animation: spin-slower 20s linear infinite; }
          .animate-spin-slow-reverse { animation: spin-slow-reverse 15s linear infinite; }
          .animate-orbit { animation: orbit 6s linear infinite; }

          @keyframes ripple {
            0% { transform: scale(1); opacity: 0.8; border-color: rgba(251, 146, 60, 0.6); }
            100% { transform: scale(1.6); opacity: 0; border-color: rgba(251, 146, 60, 0); }
          }

          @keyframes breathe {
             0%, 100% { transform: scale(1); filter: brightness(1); }
             50% { transform: scale(1.05); filter: brightness(1.2); }
          }
          .animate-breathe { animation: breathe 3s ease-in-out infinite; }
          
          @keyframes float {
             0%, 100% { transform: translateY(0); }
             50% { transform: translateY(-3px); }
          }
          .animate-float { animation: float 3s ease-in-out infinite; }
          
          @keyframes liquid-flow {
             0%, 100% { transform: scale(1); opacity: 0.3; }
             50% { transform: scale(1.2); opacity: 0.6; }
          }
          .animate-liquid-flow { animation: liquid-flow 4s ease-in-out infinite; }

           .animate-ping-slow {
             animation: ping 3s cubic-bezier(0, 0, 0.2, 1) infinite;
           }

          @keyframes shine {
            100% { left: 125%; }
            0% { left: -125%; }
          }
          .animate-shine { animation: shine 4s linear infinite; }

          /* Enhanced Sparkles */
          .sparkle {
            position: absolute;
            width: 3px;
            height: 3px;
            background: #fff;
            border-radius: 50%;
            opacity: 0;
            box-shadow: 0 0 8px #fff;
            animation: sparkle-anim 2.5s infinite ease-in-out;
          }
          .s1 { top: 25%; left: 25%; animation-delay: 0.2s; }
          .s2 { top: 65%; left: 75%; animation-delay: 1.1s; width: 4px; height: 4px; }

          @keyframes sparkle-anim {
            0%, 100% { opacity: 0; transform: scale(0); }
            50% { opacity: 1; transform: scale(1.5); }
          }
          
          .animate-pulse-slow {
            animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          }
        `}</style>
      </div>
    </QueryClientProvider>
  );
}

export default App;

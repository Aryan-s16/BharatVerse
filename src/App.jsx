import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "react-query";
import { Toaster } from "react-hot-toast";
import { Scroll, BookOpen } from "lucide-react";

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
import TourPage360 from "./pages/TourPage360";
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
  id: "550e8400-e29b-41c4-a716-446655440000",
  name: "Heritage Explorer",
  email: "explorer@bharatverse.com",
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const { user, login, logout, isAuthenticated } = useAuth();

  const [bookmarks, setBookmarks] = useLocalStorage(
    "bharatverse_bookmarks",
    []
  );

  const [userProgress, setUserProgress] = useLocalStorage(
    "bharatverse_progress",
    {
      sitesVisited: [],
      quizzesTaken: [],
      badgesEarned: [],
      totalPoints: 0,
    }
  );

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await new Promise((res) => setTimeout(res, 2000));
        login(dummyUser);
      } catch (error) {
        console.error("App initialization failed:", error);
      } finally {
        setIsLoading(false);
      }
    };
    initializeApp();
  }, [login]);

  const handlePageChange = (page, item = null) => {
    setCurrentPage(page);
    setSelectedItem(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

  const removeBookmark = (itemId, itemType) => {
    const filtered = bookmarks.filter(
      (b) => !(b.id === itemId && b.type === itemType)
    );
    setBookmarks(filtered);
  };

  const isBookmarked = (itemId, itemType) => {
    return bookmarks.some((b) => b.id === itemId && b.type === itemType);
  };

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-tr from-yellow-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
              <span className="text-white text-4xl">🕌</span>
            </div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-red-500">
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
    <>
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
        </div>
      </QueryClientProvider>

      {/* ✨ MAGICAL STORY BUTTON - HOME PAGE ONLY - BOTTOM LEFT ✨ */}
      {!isLoading && currentPage === "home" && (
        <div className="fixed bottom-6 left-6 z-[10000] pointer-events-auto">
          <button
            onClick={() => handlePageChange("story")}
            className="group relative w-16 h-16 rounded-3xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 shadow-2xl hover:shadow-purple-500/50 hover:scale-110 active:scale-95 transition-all duration-300 border-4 border-white/30 backdrop-blur-xl"
            title="✨ Chronicles of Bharat - Magical Stories"
          >
            {/* Glow Aura */}
            <div className="absolute -inset-2 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 rounded-3xl blur-xl opacity-60 group-hover:opacity-90 animate-pulse"></div>
            
            {/* Pulsing Ring */}
            <div className="absolute inset-1 bg-gradient-to-r from-white/30 to-transparent rounded-2xl animate-ping"></div>
            
            {/* Main Button */}
            <div className="relative w-full h-full flex flex-col items-center justify-center p-2 rounded-3xl bg-black/20 backdrop-blur-2xl border-2 border-white/40">
              <BookOpen 
                size={22} 
                className="text-white drop-shadow-2xl group-hover:scale-110 transition-transform duration-200 animate-bounce"
                strokeWidth={2.5}
              />
              <span className="text-[10px] font-bold text-white/95 mt-1 tracking-widest">Stories</span>
            </div>
            
            {/* Magic Particles */}
            <div className="absolute w-2 h-2 bg-yellow-400/90 rounded-full top-1 right-1 animate-ping"></div>
            <div className="absolute w-1.5 h-1.5 bg-pink-400/90 rounded-full bottom-1 left-1 animate-pulse delay-150"></div>
          </button>
        </div>
      )}

      {/* 🎨 CSS for Story Button Animations */}
      <style jsx global>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(-25%); }
          50% { transform: translateY(-40%); }
        }
        .animate-bounce {
          animation: bounce 2s infinite;
        }
        @keyframes ping {
          75%, 100% { 
            transform: scale(2); 
            opacity: 0; 
          }
        }
        .animate-ping {
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .delay-150 {
          animation-delay: 0.15s;
        }
      `}</style>
    </>
  );
}

export default App;

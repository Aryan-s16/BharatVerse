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
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 relative">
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
        
        {/* ✨ BEAUTIFUL STORYTELLING FLOATING BUTTON - HOME PAGE ONLY ✨ */}
        {currentPage === "home" && (
          <button
            onClick={() => handlePageChange("story")}
            className="fixed bottom-8 left-8 z-[9999] w-20 h-20 rounded-2xl shadow-2xl group hover:scale-110 active:scale-95 transition-all duration-300 ease-out hover:shadow-3xl bg-gradient-to-br from-purple-600 via-indigo-600 to-pink-600 border-4 border-white/20 backdrop-blur-sm"
            title="Discover Chronicles of Bharat - Magical Stories"
            aria-label="Open Storytelling"
          >
            {/* Animated Background Glow */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/30 via-indigo-400/30 to-pink-400/30 blur-xl animate-pulse opacity-75 group-hover:opacity-100 transition-all duration-500"></div>
            
            {/* Magical Orb Effect */}
            <div className="absolute inset-2 bg-gradient-to-br from-white/20 to-transparent rounded-xl animate-ping-slow"></div>
            
            {/* Main Content */}
            <div className="relative flex flex-col items-center justify-center h-full p-2">
              {/* Book Icon with Glow */}
              <BookOpen 
                size={24} 
                className="text-white drop-shadow-lg group-hover:drop-shadow-2xl group-hover:scale-110 transition-all duration-300 animate-bounce-slow"
                strokeWidth={2.5}
              />
              
              {/* Tiny Story Label */}
              <span className="text-xs font-bold text-white/90 tracking-wider mt-1 group-hover:text-white transition-colors">
                Stories
              </span>
            </div>
            
            {/* Floating Particles */}
            <div className="absolute w-2 h-2 bg-yellow-300/80 rounded-full top-1 right-1 animate-float-1"></div>
            <div className="absolute w-1.5 h-1.5 bg-pink-300/80 rounded-full bottom-1 left-1 animate-float-2"></div>
            <div className="absolute w-2 h-2 bg-indigo-300/80 rounded-full top-2 left-2 animate-float-3"></div>
          </button>
        )}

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

        {/* ✨ CSS Animations for Story Button */}
        <style jsx>{`
          @keyframes bounce-slow {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
          @keyframes ping-slow {
            0% { transform: scale(1); opacity: 1; }
            75%, 100% { transform: scale(1.3); opacity: 0; }
          }
          @keyframes float-1 {
            0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.8; }
            33% { transform: translateY(-6px) rotate(120deg); opacity: 1; }
            66% { transform: translateY(-3px) rotate(240deg); opacity: 0.9; }
          }
          @keyframes float-2 {
            0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.8; }
            33% { transform: translateY(-4px) rotate(-120deg); opacity: 1; }
            66% { transform: translateY(-8px) rotate(-240deg); opacity: 0.9; }
          }
          @keyframes float-3 {
            0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.8; }
            33% { transform: translateY(-5px) rotate(60deg); opacity: 1; }
            66% { transform: translateY(-2px) rotate(120deg); opacity: 0.9; }
          }
          
          .animate-bounce-slow { animation: bounce-slow 2.5s ease-in-out infinite; }
          .animate-ping-slow { animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
          .animate-float-1 { animation: float-1 3s ease-in-out infinite; }
          .animate-float-2 { animation: float-2 3.5s ease-in-out infinite; }
          .animate-float-3 { animation: float-3 4s ease-in-out infinite; }
        `}</style>
      </div>
    </QueryClientProvider>
  );
}

export default App;

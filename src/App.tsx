import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import TopNavbar from "./components/topNavbar";
import SideNavbar from "./components/sideNavbar";
import Home from "./pages/home";
import Admin from "./pages/admin";
import ChatPage from "./pages/chatbox";

function App() {
  const [isSideOpen, setIsSideOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
       localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
       localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  return (
    <Router>
      <div className="flex flex-col h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors">
        <TopNavbar
          toggleSide={() => setIsSideOpen(!isSideOpen)}
          isLoggedIn={isLoggedIn}
          onLoginToggle={() => setIsLoggedIn(!isLoggedIn)}
          isDark={isDark}
          toggleTheme={() => setIsDark(!isDark)}
        />
        <div className="flex flex-grow overflow-hidden">
          <SideNavbar isOpen={isSideOpen} />
            <Routes>
              <Route path="/" element={<main className="flex-grow p-4 overflow-y-auto"><Home/></main>} />
              <Route path="/admin" element={<main className="flex-grow p-4 overflow-y-auto"><Admin /></main>} />
              <Route path="/chat" element={<main className="flex-grow p-4"><ChatPage /></main>} />
            </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

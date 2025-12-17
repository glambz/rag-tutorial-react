import { Link } from "react-router-dom";
import { FaBars, FaUser, FaSignInAlt, FaSun, FaMoon } from "react-icons/fa";

type Props = {
  toggleSide: () => void;
  isLoggedIn: boolean;
  onLoginToggle: () => void;
  isDark: boolean;
  toggleTheme: () => void;
};

const TopNavbar = ({
  toggleSide,
  isLoggedIn,
  onLoginToggle,
  isDark,
  toggleTheme,
}: Props) => {
  return (
    <header className="flex items-center justify-between bg-gray-800 dark:bg-gray-950 text-white px-4 py-2 shadow-md">
      <div className="flex items-center gap-4">
        <button onClick={toggleSide} className="text-xl hover:text-gray-300">
          <FaBars />
        </button>
        <Link to="/" className="font-bold text-lg hover:text-gray-300">
          MyWeb
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="text-xl hover:text-yellow-400 transition-colors"
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <FaSun /> : <FaMoon />}
        </button>

        <button
          onClick={onLoginToggle}
          className="text-xl hover:text-gray-300 transition-colors"
        >
          {isLoggedIn ? <FaUser /> : <FaSignInAlt />}
        </button>
      </div>
    </header>
  );
};

export default TopNavbar;
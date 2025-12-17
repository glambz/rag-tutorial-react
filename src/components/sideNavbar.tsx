import { Link } from "react-router-dom";

type Props = {
  isOpen: boolean;
};

const SideNavbar = ({ isOpen }: Props) => {
  return (
    <aside
      className={`bg-gray-900 dark:bg-gray-800 text-white transition-all duration-300 ease-in-out ${
        isOpen ? "w-48 p-4" : "w-0 p-0 overflow-hidden"
      }`}
    >
      <ul className="space-y-4">
        <li>
          <Link to="/" className="block hover:text-gray-300">
            Home
          </Link>
        </li>
        <li>
          <Link to="/admin" className="block hover:text-gray-300">
            Admin
          </Link>
        </li>
        <li>
          <Link to="/chat" className="block hover:text-gray-300">
            Chat
          </Link>
        </li>
      </ul>
    </aside>
  );
};

export default SideNavbar;

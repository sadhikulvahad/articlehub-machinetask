import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <div>
      <nav className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white hover:cursor-pointer" onClick={() => navigate('/')}>ArticleHub</h1>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a
                onClick={() => navigate("/")}
                className="text-gray-300 hover:text-white transition-colors hover:cursor-pointer"
              >
                Home
              </a>
              <a
                onClick={() => navigate("/profile")}
                className="text-gray-300 hover:text-white transition-colors hover:cursor-pointer"
              >
                Profile
              </a>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-300 hover:text-white"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-zinc-900 border-t border-zinc-800">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a
                href="#"
                className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-md"
              >
                Home
              </a>
              <a
                href="#"
                className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-md"
              >
                Articles
              </a>
              <a
                href="#"
                className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-md"
              >
                Categories
              </a>
              <a
                href="#"
                className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-md"
              >
                About
              </a>
              <a
                href="#"
                className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-md"
              >
                Contact
              </a>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;

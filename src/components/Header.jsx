import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  let navigate = useNavigate();
  const userInitial = user
    ? (user.username || user.email || "?")[0].toUpperCase()
    : "";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-1000000 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-zinc-950 text-white border-b border-zinc-800">
      <div>
        <Link to="/" onClick={closeMenu} className="flex items-center">
          <img
            src="image.png"
            alt=""
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </Link>
      </div>

      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
        <Link to="/movies" className="hover:text-red-500 transition">
          Movies
        </Link>
        <Link to="/series" className="hover:text-red-500 transition">
          Series
        </Link>
        <Link to="/artists" className="hover:text-red-500 transition">
          Artists
        </Link>
      </nav>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Link
              to="/profile"
              onClick={closeMenu}
              className="w-9 h-9 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center justify-center transition"
            >
              {userInitial}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden md:inline-block px-3.5 py-1.5 text-sm font-medium rounded-lg border border-zinc-700 text-zinc-200 hover:border-red-600 hover:text-white transition"
            >
              Logout
            </button>
          </>
        ) : (
          <div className="hidden md:flex items-center gap-2.5 text-sm font-medium">
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-900 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white transition"
            >
              Register
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          aria-expanded={isMenuOpen}
          className="md:hidden p-2 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-900 transition"
        >
          {isMenuOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24"
              viewBox="0 -960 960 960"
              width="24"
              fill="currentColor"
            >
              <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24"
              viewBox="0 -960 960 960"
              width="24"
              fill="currentColor"
            >
              <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
            </svg>
          )}
        </button>
      </div>

      {isMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-zinc-950 border-b border-zinc-800 px-4 py-4 z-50 space-y-4">
          <nav className="flex flex-col gap-3 text-sm font-medium text-zinc-200">
            <Link
              to="/movies"
              onClick={closeMenu}
              className="py-1.5 hover:text-red-500 transition"
            >
              Movies
            </Link>
            <Link
              to="/series"
              onClick={closeMenu}
              className="py-1.5 hover:text-red-500 transition"
            >
              Series
            </Link>
            <Link
              to="/artists"
              onClick={closeMenu}
              className="py-1.5 hover:text-red-500 transition"
            >
              Artists
            </Link>
          </nav>

          <div className="pt-3 border-t border-zinc-800 flex flex-col gap-2.5 text-sm font-medium">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white transition"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-left transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;

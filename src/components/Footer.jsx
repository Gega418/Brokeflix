import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-zinc-950 text-white border-t border-zinc-800 px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div className="space-y-2">
          <Link to="/" className="inline-flex items-center">
            <img
              src="/image.png"
              alt="BrokeFlix"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </Link>
          <p className="text-sm text-zinc-400">Movies and Series Platform</p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-zinc-300">
          <Link to="/" className="hover:text-red-500 transition">
            Home
          </Link>
          <Link to="/profile" className="hover:text-red-500 transition">
            Profile
          </Link>
          <Link to="/login" className="hover:text-red-500 transition">
            Login
          </Link>
          <Link to="/register" className="hover:text-red-500 transition">
            Register
          </Link>
        </nav>

        <p className="text-xs text-zinc-500">
          © 2026 BrokeFlix. Every Rights Deserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;

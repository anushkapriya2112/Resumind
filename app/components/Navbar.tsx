
import { Link } from "react-router";

const Navbar = () => {
  return (
    <nav className="navbar rounded-2xl">
      <Link
        to="/"
        aria-label="Resumind home"
        className="group inline-flex items-center gap-3"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-lg font-extrabold text-white shadow-md shadow-violet-600/20 transition-transform duration-200 group-hover:scale-105">
          R
        </span>

        <span className="text-xl font-extrabold tracking-[-0.04em] text-slate-900">
          RESUMIND
        </span>
      </Link>

      <Link
        to="/upload"
        className="primary-button !min-h-10 !w-auto !rounded-xl !px-4 !py-2 text-sm"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          +
        </span>
        Upload Resume
      </Link>
    </nav>
  );
};

export default Navbar;

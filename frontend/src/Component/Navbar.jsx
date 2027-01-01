import { Link, NavLink } from "react-router-dom";
import { Clapperboard, House, Heart } from "lucide-react";
import "../css/Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">

      {/* Brand Logo */}
      <Link to="/" className="navbar-brand">
        <Clapperboard size={32} />

        <span>
          Frame<span className="brand-highlight">play</span>
        </span>
      </Link>

      {/* Navigation Links */}
      <div className="navbar-links">

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <House size={19} />
          Home
        </NavLink>

        <NavLink
          to="/Favourite"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <Heart size={19} />
          Favourites
        </NavLink>

      </div>

    </nav>
  );
}

export default Navbar;
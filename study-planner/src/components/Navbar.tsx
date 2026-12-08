import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, displayName, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = async () => {
    await logout();
    close();
    navigate("/");
  };

  const firstName = displayName.split(" ")[0];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="wordmark" onClick={close}>
          StudyPlanner
        </NavLink>

        <button
          className="menu-toggle"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>

        <nav id="site-nav" className={open ? "site-nav open" : "site-nav"} aria-label="Main">
          <NavLink to="/" end onClick={close}>Home</NavLink>
          {user && <NavLink to="/tasks" end onClick={close}>My tasks</NavLink>}
          <NavLink to="/about" onClick={close}>About</NavLink>
          {user ? (
            <>
              <NavLink to="/tasks/new" className="btn btn-primary" onClick={close}>
                Add task
              </NavLink>
              <button className="btn btn-quiet" onClick={handleLogout}>
                Log out{firstName ? ` (${firstName})` : ""}
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <NavLink to="/register" className="btn btn-primary" onClick={close}>
                Create account
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

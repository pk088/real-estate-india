import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          Bhoomi
        </Link>
        <nav className="nav-links" aria-label="Main">
          <NavLink to="/search">Browse properties</NavLink>
          {user?.role === 'seller' && (
            <>
              <NavLink to="/seller">My listings</NavLink>
              <NavLink to="/seller/properties/new">Sell a property</NavLink>
            </>
          )}
          {user && user.role !== 'admin' && (
            <>
              <NavLink to="/favourites">Saved</NavLink>
              <NavLink to="/enquiries">My enquiries</NavLink>
            </>
          )}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <span className="nav-name">{user.name}</span>
              <button
                className="btn btn-quiet"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-quiet" to="/login">
                Log in
              </Link>
              <Link className="btn btn-primary" to="/register">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

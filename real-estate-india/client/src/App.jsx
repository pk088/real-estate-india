import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Favourites from './pages/Favourites.jsx';
import MyEnquiries from './pages/MyEnquiries.jsx';
import SellerDashboard from './pages/SellerDashboard.jsx';
import PropertyForm from './pages/PropertyForm.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function NotFound() {
  return (
    <div className="container page">
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link className="btn btn-primary" to="/">
        Go to the home page
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
          <Route path="/external/:provider/:extId" element={<PropertyDetail external />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/favourites" element={<ProtectedRoute roles={['buyer', 'seller']}><Favourites /></ProtectedRoute>} />
          <Route path="/enquiries" element={<ProtectedRoute roles={['buyer', 'seller']}><MyEnquiries /></ProtectedRoute>} />
          <Route path="/seller" element={<ProtectedRoute roles={['seller']}><SellerDashboard /></ProtectedRoute>} />
          <Route path="/seller/properties/new" element={<ProtectedRoute roles={['seller']}><PropertyForm /></ProtectedRoute>} />
          <Route path="/seller/properties/:id/edit" element={<ProtectedRoute roles={['seller']}><PropertyForm /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          Bhoomi connects buyers and sellers through our team. Seller contact details are shared only by the admin.
        </div>
      </footer>
    </>
  );
}

import { BrowserRouter, Route, Routes, Link, Navigate } from "react-router-dom";
import { AuthContext, AuthProvider } from "./context/AuthContext";
import AuthModal from "./components/AuthModal";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Movies from "./pages/Movies";
import Series from "./pages/Series";
import Artists from "./pages/Artists";
import Profile from "./pages/Profile";
import Header from "./components/Header";
import Footer from "./components/Footer";
import MovieDetails from "./pages/MovieDetails";
import SeriesDetails from "./pages/SeriesDetails";
import ArtistsDetails from "./pages/ArtistsDetails";
import { FavoritesProvider } from "./context/FavoritesContext";
import { useContext } from "react";

function AppContent() {
  const user = useContext(AuthContext);

  return (
    <div>
      <Header />
      <AuthModal />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:id" element={<MovieDetails />} />
          <Route path="/series" element={<Series />} />
          <Route path="/series/:id" element={<SeriesDetails />} />
          <Route path="/artists" element={<Artists />} />
          <Route path="/artists/:id" element={<ArtistsDetails />} />
          <Route
            path="/profile"
            element={user ? <Profile /> : <Navigate to="/login" replace />}
          />
          <Route path="*" element={<h1 className="text-5xl text-red-700">404 error page not found</h1>}/>
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <FavoritesProvider>
          <AppContent />
        </FavoritesProvider>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

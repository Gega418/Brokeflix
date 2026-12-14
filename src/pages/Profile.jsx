import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";

const Profile = () => {
const { favorites, removeFavorite } = useFavorites();

  const movies = favorites.filter((item) => item.mediaType === "movie");
  const series = favorites.filter((item) => item.mediaType === "tv");
  const artists = favorites.filter((item) => item.mediaType === "person");

  const getDetailsPath = (item) => {
    if (item.mediaType === "movie") return `/movies/${item.id}`;
    if (item.mediaType === "tv") return `/series/${item.id}`;
    return `/artists/${item.id}`;
  };

  const renderSection = (sectionTitle, items) => {
    if (items.length === 0) return null;

    return (
      <div>
        <h3 className="text-xl font-bold text-white mb-4">
          {sectionTitle} ({items.length})
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item) => (
            <div
              key={`${item.mediaType}-${item.id}`}
              className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition flex flex-col justify-between"
            >
              <Link to={getDetailsPath(item)} className="block">
                <div className="w-full bg-zinc-950">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <h4 className="text-sm font-semibold text-white group-hover:text-red-400 transition">
                    {item.title}
                  </h4>
                  <p className="text-xs text-zinc-400">{item.subtitle}</p>
                </div>
              </Link>

              <div className="px-3 pb-3 pt-1">
                <button
                  type="button"
                  onClick={() => removeFavorite(item.id, item.mediaType)}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center text-xl font-bold shrink-0">
            U
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              My Profile
            </h1>
            <p className="text-sm text-zinc-400">
              Total Favorites: {favorites.length}
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white">Saved Favorites</h2>

        {favorites.length === 0 ? (
          <p className="text-sm text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            Nothing in Favorites yet.
          </p>
        ) : (
          <div className="space-y-8">
            {renderSection("Movies", movies)}
            {renderSection("TV Series", series)}
            {renderSection("Artists", artists)}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile
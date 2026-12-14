import { useEffect, useState } from "react";
import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_URL } from "../api";
import { Link } from "react-router-dom";

const Artists = () => {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const fetchPersons = async () => {
      try {
        setLoading(true);
        setError("");

        let url = "";

        if (debouncedSearch) {
          const params = new URLSearchParams({
            api_key: TMDB_API_KEY,
            query: debouncedSearch,
            page: String(page),
          });
          url = `${TMDB_BASE_URL}/search/person?${params.toString()}`;
        } else {
          const params = new URLSearchParams({
            api_key: TMDB_API_KEY,
            page: String(page),
          });
          url = `${TMDB_BASE_URL}/person/popular?${params.toString()}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Failed to load artists");
        }

        const data = await response.json();
        setPersons(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 10000000));
      } catch (err) {
        console.error(err);
        setError("couldnt done artists download");
      } finally {
        setLoading(false);
      }
    };

    fetchPersons();
  }, [page, debouncedSearch]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-3xl font-bold">Artists</h1>

          <div className="w-full sm:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Artist"
              className="w-full bg-zinc-900 text-white text-sm rounded-lg px-3.5 py-2 border border-zinc-700 focus:outline-none focus:border-red-600 transition"
            />
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-zinc-400">Loading...</p>
        ) : error ? (
          <p className="p-6 text-red-500">{error}</p>
        ) : persons.length === 0 ? (
          <p className="p-6 text-zinc-400">No artist found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {persons.map((artist) => {
              const poster = artist.profile_path
                ? `${TMDB_IMAGE_URL}${artist.profile_path}`
                : "https://via.placeholder.com/500x750?text=No+Image";

              return (
                <div
                  key={artist.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden group"
                >
                  <Link to={`/artists/${artist.id}`}>
                    <img
                      src={poster}
                      alt={artist.name}
                      className="w-full h-64 object-cover hover:scale-[1.03] transition"
                    />
                  </Link>
                  <div className="p-3 space-y-1">
                    <h2 className="text-sm font-semibold group-hover:text-red-400 transition">
                      {artist.name}
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {artist.known_for_department || "Artist"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="px-4 py-1.5 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 transition cursor-pointer disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <span className="text-sm text-zinc-300">
            Page <span className="font-semibold text-white">{page}</span> of{" "}
            <span className="font-semibold text-white">{totalPages}</span>
          </span>

          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="px-4 py-1.5 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 transition cursor-pointer disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default Artists;
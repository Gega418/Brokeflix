import { useEffect, useState } from "react";
import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_URL } from "../api";
import { Link } from "react-router-dom";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "More Popular first" },
  { value: "vote_average.asc", label: "Rating Ascending" },
  { value: "primary_release_date.desc", label: "Release Date Descending" },
  { value: "primary_release_date.asc", label: "Release Date Ascending" },
  { value: "title.asc", label: "Title (A-Z)" },
  { value: "title.desc", label: "Title (Z-A)" },
];

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [releaseFrom, setReleaseFrom] = useState("");
  const [releaseTo, setReleaseTo] = useState("2027-05-29");
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [minScore, setMinScore] = useState(0);
  const [maxRuntime, setMaxRuntime] = useState(360);
  const [sortBy, setSortBy] = useState("popularity.desc");

  const [appliedFilters, setAppliedFilters] = useState({
    releaseFrom: "",
    releaseTo: "2027-05-29",
    selectedGenres: [],
    minScore: 0,
    maxRuntime: 360,
    sortBy: "popularity.desc",
  });

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch(
          `${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch genres");
        }
        const data = await response.json();
        setGenres(data.genres || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchGenres();
  }, []);

  const toggleGenre = (genreId) => {
    setSelectedGenres((prev) =>
      prev.includes(genreId)
        ? prev.filter((id) => id !== genreId)
        : [...prev, genreId]
    );
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({
      releaseFrom,
      releaseTo,
      selectedGenres,
      minScore,
      maxRuntime,
      sortBy,
    });
  };

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const trimmedQuery = searchTerm.trim()
        let url = ""

        if (trimmedQuery) {
        const params = new URLSearchParams({
          api_key: TMDB_API_KEY,
          query: trimmedQuery,
          page: String(page),
        });
        url = `${TMDB_BASE_URL}/search/movie?${params.toString()}`;
      } else {
        const params = new URLSearchParams({
          api_key: TMDB_API_KEY,
          page: String(page),
          sort_by: appliedFilters.sortBy,
          "vote_average.gte": String(appliedFilters.minScore),
        });

        if (appliedFilters.selectedGenres.length > 0) {
          params.set("with_genres", appliedFilters.selectedGenres.join(","));
        }

        if (appliedFilters.releaseFrom) {
          params.set("primary_release_date.gte", appliedFilters.releaseFrom);
        }
        if (appliedFilters.releaseTo) {
          params.set("primary_release_date.lte", appliedFilters.releaseTo);
        }

        url = `${TMDB_BASE_URL}/discover/movie?${params.toString()}`;
      }

        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error("Failed to load series");
        }

        const data = await response.json();
        setMovies(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 10000000));
      } catch (err) {
        console.error(err);
        setError("couldnt done movies download");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [page, searchTerm, appliedFilters]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold">Movies</h1>

          <div className="w-full sm:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {setSearchTerm(e.target.value); setPage(1)}}
              placeholder="Search movie"
              className="w-full bg-zinc-900 text-white text-sm rounded-lg px-3.5 py-2 border border-zinc-700 focus:outline-none focus:border-red-600 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <form onSubmit={handleApplyFilters} className="col-span-1 space-y-5">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
              <h2 className="font-bold border-b border-zinc-800 pb-2">
                Sort
              </h2>
              <label className="text-sm text-zinc-300">
                Sort Movie
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-zinc-950 text-white text-sm rounded-lg px-3 py-2 border border-zinc-700 focus:outline-none focus:border-red-600 transition"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-5">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-zinc-200">
                  Release Time
                </h3>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400">
                    From
                  </label>
                  <input
                    type="date"
                    value={releaseFrom}
                    onChange={(e) => setReleaseFrom(e.target.value)}
                    className="w-full bg-zinc-950 text-white text-sm rounded-lg px-3 py-1.5 border border-zinc-700 focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400">
                    To
                  </label>
                  <input
                    type="date"
                    value={releaseTo}
                    onChange={(e) => setReleaseTo(e.target.value)}
                    className="w-full bg-zinc-950 text-white text-sm rounded-lg px-3 py-1.5 border border-zinc-700 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <h3 className="text-sm font-bold text-zinc-200">Genres</h3>
                <div className="flex flex-wrap gap-2">
                  {genres.map((genre) => {
                    const active = selectedGenres.includes(genre.id);
                    return (
                      <button
                        key={genre.id}
                        type="button"
                        onClick={() => toggleGenre(genre.id)}
                        aria-pressed={active}
                        className={`px-3 py-1 text-xs rounded-full border transition ${
                          active
                            ? "bg-red-600 border-red-600 text-white font-semibold"
                            : "bg-zinc-950 border-zinc-700 text-zinc-300 hover:border-red-500 hover:text-white"
                        }`}
                      >
                        {genre.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <label
                  htmlFor="score-range"
                  className="block text-sm text-zinc-200"
                >
                  Users Score:{" "}
                  <span className="text-red-500 font-semibold">{minScore}</span>
                </label>
                <input
                  id="score-range"
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer"
                />
              </div>

              <div className="pt-4 space-y-2">
                <label
                  htmlFor="runtime-range"
                  className="block text-sm text-zinc-200"
                >
                  Runtime:{" "}
                  <span className="text-red-500 font-semibold">
                    {maxRuntime}
                  </span>
                </label>
                <input
                  id="runtime-range"
                  type="range"
                  min="0"
                  max="360"
                  step="15"
                  value={maxRuntime}
                  onChange={(e) => setMaxRuntime(Number(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-2 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition cursor-pointer"
                >
                  Search / Filter
                </button>
              </div>
            </div>
          </form>

          <div className="lg:col-span-3 space-y-8">
            {loading ? (
              <p className="text-zinc-400">Loading...</p>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : movies.length === 0 ? (
              <p className="text-zinc-400">
                No movie found with this filter.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                {movies.map((movie) => {
                  const poster = movie.poster_path
                    ? `${TMDB_IMAGE_URL}${movie.poster_path}`
                    : "https://via.placeholder.com/500x750?text=No+Image";

                  return (
                    <div
                      key={movie.id}
                      className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
                    >
                      <Link to={`/movies/${movie.id}`}>
                        <img
                          src={poster}
                          className="w-full h-64 object-cover hover:scale-[1.03] transition"
                        />
                      </Link>
                      <div className="p-3 space-y-1">
                        <h2 className="text-sm font-semibold hover:text-red-400 transition">
                          {movie.title}
                        </h2>
                        <p className="text-xs text-zinc-400">
                          ⭐{" "}
                          {movie.vote_average
                            ? movie.vote_average.toFixed(1)
                            : "N/A"}
                        </p>
                        <p className="text-s text-zinc-400">
                          {movie.release_date 
                            ? movie.release_date
                            : "N/A"}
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
                className="px-4 py-1.5 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 transition"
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
                className="px-4 py-1.5 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Movies;
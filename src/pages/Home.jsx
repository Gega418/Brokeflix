import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_URL } from "../api";

const Home = () => {
  const [slides, setSlides] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeWindow, setTimeWindow] = useState("day");
  const [trendingItems, setTrendingItems] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState("");
  const [popularCategory, setPopularCategory] = useState("in_theaters");
  const [popularItems, setPopularItems] = useState([]);
  const [popularLoading, setPopularLoading] = useState(true);
  const [popularError, setPopularError] = useState("");

  useEffect(() => {
    const fetchHeroMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${TMDB_BASE_URL}/trending/movie/day?api_key=${TMDB_API_KEY}`
        );

        if (!response.ok) {
          throw new Error("Failed to load slider movies");
        }

        const data = await response.json();
        const validSlides = (data.results || [])
          .filter((item) => item.backdrop_path)
          .slice(0, 8);

        setSlides(validSlides);
        setCurrentIndex(0);
      } catch (err) {
        console.error(err);
        setError("Failed to load slider movies");
      } finally {
        setLoading(false);
      }
    };

    fetchHeroMovies();
  }, []);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        setTrendingLoading(true);
        setTrendingError("");

        const response = await fetch(
          `${TMDB_BASE_URL}/trending/all/${timeWindow}?api_key=${TMDB_API_KEY}`
        );

        if (!response.ok) {
          throw new Error("Failed to load trending items");
        }

        const data = await response.json();
        const filtered = (data.results || []).filter(
          (item) => item.media_type === "movie" || item.media_type === "tv"
        );

        setTrendingItems(filtered);
      } catch (err) {
        console.error(err);
        setTrendingError("failed to load trending series");
      } finally {
        setTrendingLoading(false);
      }
    };

    fetchTrending();
  }, [timeWindow]);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        setPopularLoading(true);
        setPopularError("");

        let endpoint = `${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}`;
        let defaultType = "movie";

        if (popularCategory === "tv") {
          endpoint = `${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}`;
          defaultType = "tv";
        } else if (popularCategory === "movies") {
          endpoint = `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`;
          defaultType = "movie";
        }

        const response = await fetch(endpoint);

        if (!response.ok) {
          throw new Error("Failed to load popular items");
        }

        const data = await response.json();
        const normalized = (data.results || []).map((item) => ({
          ...item,
          media_type: item.media_type || defaultType,
        }));

        setPopularItems(normalized);
      } catch (err) {
        console.error(err);
        setPopularError("failted to load popular items");
      } finally {
        setPopularLoading(false);
      }
    };

    fetchPopular();
  }, [popularCategory]);

  const handlePrev = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  if (loading) return <p className="p-6 text-white">Loading...</p>;
  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (slides.length === 0) return null;

  const currentSlide = slides[currentIndex];
  const backdropUrl = `${TMDB_IMAGE_URL}${currentSlide.backdrop_path}`;

  return (
    <div>
      <div
        className="relative w-full h-100 md:h-125 bg-contain bg-center flex flex-col justify-between p-8 text-white transition-all duration-500"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(9, 9, 11, 0.96), rgba(127, 29, 29, 0.35), rgba(9, 9, 11, 0.5)), url(${backdropUrl})`,
        }}
      >
        <div className="max-w-2xl mt-auto mb-8">
          <h1 className="text-3xl md:text-5xl font-bold mb-3">
            {currentSlide.title || currentSlide.name}
          </h1>
          <p className="md:text-lg text-zinc-200">
            {currentSlide.overview || "no overview"}
          </p>
          <Link
            to={`/movies/${currentSlide.id}`}
            className="inline-block mt-4 px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-md transition"
          >
            check
          </Link>
        </div>

        <div className="flex items-center justify-between w-full bg-zinc-950 p-3 rounded-lg border border-red-900">
          <button
            onClick={handlePrev}
            className="px-4 py-1 text-red-500 hover:text-white transition"
          >
            ❮
          </button>

          <span className="text-sm font-medium text-zinc-200">
            {currentSlide.title || currentSlide.name}
          </span>

          <button
            onClick={handleNext}
            className="px-4 py-1 text-red-500 hover:text-white transition"
          >
            ❯
          </button>
        </div>
      </div>

      <section className="px-6 py-8 text-white">
        <div className="flex items-center mb-6">
          <h2 className="text-2xl font-bold">Trending</h2>

          <div className="inline-flex rounded-full border border-red-900 bg-zinc-950 p-0.5">
            <button
              onClick={() => setTimeWindow("day")}
              className={`px-4 py-1 text-sm rounded-full transition ${
                timeWindow === "day"
                  ? "bg-red-600 text-white font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setTimeWindow("week")}
              className={`px-4 py-1 text-sm rounded-full transition ${
                timeWindow === "week"
                  ? "bg-red-600 text-white font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              This Week
            </button>
          </div>
        </div>

        {trendingLoading ? (
          <p className="text-zinc-400">loading...</p>
        ) : trendingError ? (
          <p className="text-red-500">{trendingError}</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {trendingItems.map((item) => {
              const title = item.title || item.name || "Untitled";
              const date = item.release_date || item.first_air_date || "";
              const poster = item.poster_path
                ? `${TMDB_IMAGE_URL}${item.poster_path}`
                : "https://via.placeholder.com/500x750?text=No+Image";
              const targetRoute =
                item.media_type === "tv"
                  ? `/series/${item.id}`
                  : `/movies/${item.id}`;

              return (
                <Link
                  key={`${item.media_type}-${item.id}`}
                  to={targetRoute}
                  className="w-40 sm:w-44 shrink-0"
                >
                  <img
                    src={poster}
                    alt={title}
                    className="w-full h-64 object-cover rounded-xl hover:scale-[1.02] transition"
                  />
                  <h3 className="mt-2 text-sm font-semibold text-red-400">
                    {title}
                  </h3>
                  {date && (
                    <p className="text-xs text-zinc-400 mt-1">{date}</p>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="px-6 py-8 text-white">
        <div className="flex flex-wrap items-center gap-6 mb-6">
          <h2 className="text-2xl font-bold">Popular</h2>

          <div className="inline-flex rounded-full border border-red-900 bg-zinc-950 p-0.5">
            <button
              onClick={() => setPopularCategory("in_theaters")}
              className={`px-4 py-1 text-sm rounded-full transition ${
                popularCategory === "in_theaters"
                  ? "bg-red-600 text-white font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              Cinema
            </button>
            <button
              onClick={() => setPopularCategory("movies")}
              className={`px-4 py-1 text-sm rounded-full transition ${
                popularCategory === "movies"
                  ? "bg-red-600 text-white font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              Movies
            </button>
            <button
              onClick={() => setPopularCategory("tv")}
              className={`px-4 py-1 text-sm rounded-full transition ${
                popularCategory === "tv"
                  ? "bg-red-600 text-white font-semibold"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              Series
            </button>
          </div>
        </div>

        {popularLoading ? (
          <p className="text-zinc-400">Loading...</p>
        ) : popularError ? (
          <p className="text-red-500">{popularError}</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {popularItems.map((item) => {
              const title = item.title || item.name || "Untitled";
              const date = item.release_date || item.first_air_date || "";
              const poster = item.poster_path
                ? `${TMDB_IMAGE_URL}${item.poster_path}`
                : "https://via.placeholder.com/500x750?text=No+Image";
              const targetRoute =
                item.media_type === "tv"
                  ? `/series/${item.id}`
                  : `/movies/${item.id}`;

              return (
                <Link
                  key={`${item.media_type}-${item.id}`}
                  to={targetRoute}
                  className="w-40 sm:w-44 shrink-0"
                >
                  <img
                    src={poster}
                    alt={title}
                    className="w-full h-64 object-cover rounded-xl hover:scale-[1.02] transition"
                  />
                  <h3 className="mt-2 text-sm font-semibold text-red-400">
                    {title}
                  </h3>
                  {date && (
                    <p className="text-xs text-zinc-400 mt-1">{date}</p>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_URL, API_URL } from "../api";
import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";

const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState();
  const [cast, setCast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const { toggleFavorite, isFavorite } = useFavorites();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const { user } = useAuth();
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [userRating, setUserRating] = useState(null);
  const [ratingError, setRatingError] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`,
        );

        if (!response.ok) {
          throw new Error("Failed to load movie details");
        }

        const data = await response.json();
        console.log("Movie details:", data);
        setMovie(data);
      } catch (err) {
        console.error(err);
        setError("movies details download couldnt be completed");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  useEffect(() => {
    const fetchMovieCredits = async () => {
      try {
        const response = await fetch(
          `${TMDB_BASE_URL}/movie/${id}/credits?api_key=${TMDB_API_KEY}`,
        );
        const data = await response.json();
        setCast(data.cast || []);
      } catch (error) {
        console.error("Failed to fetch cast:", error);
        setCast([]);
      }
    };

    if (id) {
      fetchMovieCredits();
    }
  }, [id]);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setCommentError("");
        const response = await fetch(
          `${API_URL}/api/comments?targetType=movie&targetId=${id}`,
        );
        const data = await response.json();

        if (!response.ok) {
          setCommentError(data.message || "Failed to load comments");
          setComments([]);
          return;
        }

        setComments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch comments:", err);
        setCommentError("Failed to load comments");
        setComments([]);
      }
    };

    if (id) {
      fetchComments();
    }
  }, [id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setCommentError("");

    if (!user?.id || !user?.username) {
      setCommentError("You should be logged in to comment");
      return;
    }

    if (!commentText || commentText.trim() === "") {
      setCommentError("Comment text is required");
      return;
    }

    try {
      setSubmittingComment(true);

      const response = await fetch(`${API_URL}/api/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetType: "movie",
          targetId: id,
          text: commentText,
          userId: user.id,
          username: user.username,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setCommentError(data.message || "Failed to post comment");
        return;
      }

      if (data.comment) {
        setComments((prev) => [...prev, data.comment]);
      }
      setCommentText("");
    } catch (err) {
      console.error("Failed to post comment:", err);
      setCommentError("Failed to post comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  useEffect(() => {
    const fetchRatings = async () => {
      try {
        setRatingError("");
        const userQuery = user?.id ? `&userId=${user.id}` : "";
        const response = await fetch(
          `${API_URL}/api/ratings?targetType=movie&targetId=${id}${userQuery}`,
        );
        const data = await response.json();

        if (!response.ok) {
          setRatingError(data.message || "Failed to load ratings");
          return;
        }

        setAverage(Number(data.average) || 0);
        setCount(Number(data.count) || 0);
        setUserRating(
          data.userRating !== undefined && data.userRating !== null
            ? Number(data.userRating)
            : null,
        );
      } catch (err) {
        console.error("Failed to fetch ratings:", err);
        setRatingError("Failed to load ratings");
      }
    };

    if (id) {
      fetchRatings();
    }
  }, [id, user?.id]);

  const handleRatingSelect = async (selectedScore) => {
    setRatingError("");

    if (!user?.id || !user?.username) {
      setRatingError("You should be logged in to give rating");
      return;
    }

    try {
      setSubmittingRating(true);

      const response = await fetch(`${API_URL}/api/ratings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetType: "movie",
          targetId: id,
          rating: selectedScore,
          userId: user.id,
          username: user.username,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setRatingError(data.message || "Failed to save rating");
        return;
      }

      setAverage(Number(data.average) || 0);
      setCount(Number(data.count) || 0);
      setUserRating(
        data.userRating !== undefined && data.userRating !== null
          ? Number(data.userRating)
          : selectedScore,
      );
    } catch (err) {
      console.error("Failed to save rating:", err);
      setRatingError("Failed to save rating");
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) return <p className="p-6 text-white">Loading details...</p>;
  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (!movie) return null;

  const favoriteItem = {
    id: movie.id,
    mediaType: "movie",
    title: movie.title,
    image: movie.poster_path
      ? `${TMDB_IMAGE_URL}${movie.poster_path}`
      : "https://via.placeholder.com/500x750?text=No+Image",
    subtitle: movie.release_date ? movie.release_date.slice(0, 4) : "Movie",
  };

  const saved = isFavorite(movie.id, "movie");

  const handleFavoriteClick = () => {
    const allowed = toggleFavorite(favoriteItem);
    if (!allowed) {
      navigate("/login");
    }
  };

  const poster = movie.poster_path
    ? `${TMDB_IMAGE_URL}${movie.poster_path}`
    : "https://via.placeholder.com/500x750?text=No+Image";

  const scoreButtons = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-10">
        <div>
          <Link
            to="/movies"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-4 py-2 rounded-lg transition"
          >
            ← Back to Movies
          </Link>
        </div>

        <div className="flex flex-col md:flex-row items-start gap-8 lg:gap-10">
          <div className="w-full max-w-xs sm:max-w-sm md:w-72 lg:w-80 mx-auto md:mx-0">
            <img
              src={poster}
              alt={movie.title || "Movie"}
              className="w-full rounded-2xl object-cover border border-zinc-800"
            />
          </div>

          <div className="flex-1 min-w-0 w-full space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-400">
                <span>Release Date: {movie.release_date || "N/A"}</span>
                <span>•</span>
                <span>
                  Runtime: {movie.runtime ? `${movie.runtime} min` : "N/A"}
                </span>
                <span>•</span>
                <span className="text-amber-400 font-semibold">
                  ⭐ Rating:{" "}
                  {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-lg font-bold text-white">Overview</h3>
              <p className="text-sm text-zinc-300 max-w-3xl">
                {movie.overview || "description isnt available"}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleFavoriteClick}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  saved
                    ? "bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-zinc-700"
                    : "bg-red-600 text-white hover:bg-red-500"
                }`}
              >
                {saved ? "Added to Favorites" : "Add to Favorites"}
              </button>
            </div>

            <div className="space-y-4 pt-5 border-t border-zinc-800 max-w-2xl">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-white">Rating</h2>
                <div className="text-sm text-zinc-300">
                  <span className="text-lg font-bold text-white">
                    {count > 0 ? `${average} / 10` : "No ratings yet"}
                  </span>{" "}
                  <span className="text-zinc-400">({count} votes)</span>
                </div>
              </div>

              {user?.id && user?.username ? (
                <div className="space-y-2">
                  <p className="text-xs text-zinc-400">
                    {userRating !== null
                      ? `Your rating: ${userRating} / 10 (click a number to update)`
                      : "Select a score from 1 to 10:"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {scoreButtons.map((score) => {
                      const isSelected = userRating === score;
                      return (
                        <button
                          key={score}
                          type="button"
                          disabled={submittingRating}
                          onClick={() => handleRatingSelect(score)}
                          className={`w-10 h-10 rounded-lg text-sm font-semibold transition cursor-pointer ${
                            isSelected
                              ? "bg-red-600 text-white"
                              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800 hover:text-white"
                          }`}
                        >
                          {score}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-400">
                  Please{" "}
                  <Link to="/login" className="text-red-400 hover:underline">
                    log in
                  </Link>{" "}
                  to rate this movie.
                </p>
              )}

              {ratingError && (
                <p className="text-sm text-red-500">{ratingError}</p>
              )}
            </div>
          </div>
        </div>

        {cast.length > 0 && (
          <div className="space-y-4 pt-2">
            <h2 className="text-2xl font-bold text-white">Artists</h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {cast.slice(0, 10000).map((actor) => {
                const actorPoster = actor.profile_path
                  ? `${TMDB_IMAGE_URL}${actor.profile_path}`
                  : "https://via.placeholder.com/500x750?text=No+Image";

                return (
                  <Link
                    key={actor.credit_id || actor.id}
                    to={`/artists/${actor.id}`}
                    className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition"
                  >
                    <div className="w-full bg-zinc-950">
                      <img
                        src={actorPoster}
                        alt={actor.name || ""}
                        className="w-full h-full object-cover hover:scale-105 transition"
                      />
                    </div>
                    <div className="p-3 space-y-0.5">
                      <p className="text-sm font-semibold text-white hover:text-red-400 transition">
                        {actor.name}
                      </p>
                      {actor.character && (
                        <p className="text-xs text-zinc-400">
                          as {actor.character}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-5 pt-4 border-t border-zinc-800">
          <h2 className="text-2xl font-bold text-white">Comments</h2>

          {user?.id && user?.username ? (
            <form
              onSubmit={handleCommentSubmit}
              className="space-y-3 max-w-2xl"
            >
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500"
              />
              <button
                type="submit"
                disabled={submittingComment}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-500 transition cursor-pointer"
              >
                {submittingComment ? "Posting..." : "Post Comment"}
              </button>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              Please{" "}
              <Link to="/login" className="text-red-400 hover:underline">
                log in
              </Link>{" "}
              to write a comment.
            </p>
          )}

          {commentError && (
            <p className="text-sm text-red-500">{commentError}</p>
          )}

          <div className="space-y-3 max-w-2xl">
            {comments.length === 0 ? (
              <p className="text-sm text-zinc-500">No comments yet.</p>
            ) : (
              comments.map((c) => (
                <div
                  key={c.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="font-semibold text-white">
                      {c.username}
                    </span>
                    <span>
                      {c.createdAt
                        ? new Date(c.createdAt).toLocaleString()
                        : ""}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-200">{c.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;

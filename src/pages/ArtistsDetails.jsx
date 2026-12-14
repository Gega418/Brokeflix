import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_URL, API_URL } from "../api";
import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";

const ArtistsDetails = () => {
  const { id } = useParams();
  const [artists, setArtists] = useState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
    const fetchArtistsDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${TMDB_BASE_URL}/person/${id}?api_key=${TMDB_API_KEY}&append_to_response=combined_credits`,
        );

        if (!response.ok) {
          throw new Error("Failed to load artists details");
        }

        const data = await response.json();
        console.log("Artist details:", data);
        setArtists(data);
      } catch (err) {
        console.error(err);
        setError("person details download couldnt be completed");
      } finally {
        setLoading(false);
      }
    };

    fetchArtistsDetails();
  }, [id]);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setCommentError("");
        const response = await fetch(
          `${API_URL}/api/comments?targetType=artist&targetId=${id}`,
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
          `${API_URL}/api/ratings?targetType=artist&targetId=${id}${userQuery}`,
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
          targetType: "artist",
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
  if (!artists) return null;

  const favoriteItem = {
    id: artists.id,
    mediaType: "person",
    title: artists.name,
    image: artists.profile_path
      ? `${TMDB_IMAGE_URL}${artists.profile_path}`
      : "https://via.placeholder.com/500x750?text=No+Image",
    subtitle: artists.known_for_department || "Artist",
  };

  const saved = isFavorite(artists.id, "artist");

  const handleFavoriteClick = () => {
    const allowed = toggleFavorite(favoriteItem);
    if (!allowed) {
      navigate("/login");
    }
  };

  const poster = artists.profile_path
    ? `${TMDB_IMAGE_URL}${artists.profile_path}`
    : "https://via.placeholder.com/500x750?text=No+Image";

  const credits = artists.combined_credits?.cast || [];
  const scoreButtons = [1,2,3,4,5,6,7,8,9,10]
  
  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <Link
            to="/artists"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-4 py-2 rounded-lg transition"
          >
            ← Back to Artists
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-10">
          <div className="w-full max-w-xs sm:max-w-sm lg:w-80 mx-auto lg:mx-0">
            <img
              src={poster}
              alt={artists.name || "Artist"}
              className="w-full rounded-2xl object-cover border border-zinc-800"
            />
          </div>

          <div className="flex-1 min-w-0 w-full space-y-8">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-white">
                    {artists.name}
                  </h1>
                  <p className="text-sm text-red-500 font-medium mt-1">
                    {artists.known_for_department || "Artist"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleFavoriteClick}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    saved
                      ? "bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-zinc-700"
                      : "bg-red-600 text-white hover:bg-red-500"
                  }`}
                >
                  {saved ? "Added to Favorites" : "Add to Favorites"}
                </button>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-400">
                <p>
                  <span className="text-zinc-200 font-medium">Born:</span>{" "}
                  {artists.birthday || "N/A"}
                  {artists.place_of_birth ? ` — ${artists.place_of_birth}` : ""}
                </p>

                {artists.deathday && (
                  <p>
                    <span className="text-zinc-200 font-medium">Died:</span>{" "}
                    {artists.deathday}
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <h2 className="text-xl font-bold text-white">Biography</h2>
                <p className="text-sm text-zinc-300">
                  {artists.biography || "biography not found"}
                </p>
              </div>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-zinc-800 max-w-2xl">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-white">Rating</h2>
                <div className="text-sm text-zinc-300">
                  <span className="text-lg font-bold text-white">
                    {count > 0 ? `${average} / 10` : "No ratings yet"}
                  </span>{" "}
                  <span className="text-zinc-400">
                    ({count} votes)
                  </span>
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
                  to rate this artist.
                </p>
              )}

              {ratingError && (
                <p className="text-sm text-red-500">{ratingError}</p>
              )}
            </div>

            <div className="space-y-4 pt-2">
              <h2 className="text-xl font-bold text-white">Known For</h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {credits.slice(0, 10000000).map((item) => {
                  const itemPoster = item.poster_path
                    ? `${TMDB_IMAGE_URL}${item.poster_path}`
                    : "https://via.placeholder.com/500x750?text=No+Image";

                  const title = item.title || item.name;
                  const targetRoute =
                    item.media_type === "tv"
                      ? `/series/${item.id}`
                      : `/movies/${item.id}`;

                  return (
                    <Link
                      to={targetRoute}
                      className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition"
                    >
                      <div className="w-full bg-zinc-950">
                        <img
                          src={itemPoster}
                          alt={title || ""}
                          className="w-full h-full object-cover hover:scale-105 transition"
                        />
                      </div>
                      <div className="p-2.5 space-y-0.5">
                        <p className="text-xs sm:text-sm font-semibold text-white hover:text-red-400 transition">
                          {title}
                        </p>
                        {item.character && (
                          <p className="text-xs text-zinc-400">
                            as {item.character}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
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
                      <p className="text-sm text-zinc-200">
                        {c.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtistsDetails;

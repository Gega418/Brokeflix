const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
export const ORIGINAL_IMAGE_URL = 'https://image.tmdb.org/t/p/original';

const fetchFromTMDB = async (endpoint, params = '') => {
  try {
    const response = await fetch(
      `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=en-US${params}`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching from endpoint ${endpoint}:`, error);
    return null;
  }
};


export const fetchPopularMovies = async (page = 1) => {
  const data = await fetchFromTMDB('/movie/popular', `&page=${page}`);
  return data ? data.results : [];
};

export const fetchMovieDetails = async (movieId) => {
  return await fetchFromTMDB(`/movie/${movieId}`);
};

export const fetchMovieTrailer = async (movieId) => {
  const data = await fetchFromTMDB(`/movie/${movieId}/videos`);
  if (!data || !data.results) return null;
  
  const trailer = data.results.find(
    (video) => (video.type === 'Trailer' || video.type === 'Teaser') && video.site === 'YouTube'
  );
  return trailer ? trailer.key : null;
};



export const fetchPopularTVShows = async (page = 1) => {
  const data = await fetchFromTMDB('/tv/popular', `&page=${page}`);
  return data ? data.results : [];
};

export const fetchTVDetails = async (tvId) => {
  return await fetchFromTMDB(`/tv/${tvId}`);
};



export const fetchPopularPeople = async (page = 1) => {
  const data = await fetchFromTMDB('/person/popular', `&page=${page}`);
  return data ? data.results : [];
};

export const fetchMovieCredits = async (movieId) => {
  const data = await fetchFromTMDB(`/movie/${movieId}/credits`);
  return data ? data.cast : [];
};



export const searchMulti = async (query) => {
  if (!query) return [];
  const data = await fetchFromTMDB('/search/multi', `&query=${encodeURIComponent(query)}`);
  return data ? data.results : [];
};
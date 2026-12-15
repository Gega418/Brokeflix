export const API_URL = window.location.hostname !== "localhost" ? import.meta.env.VITE_API_URL : "http://localhost:5000";

console.log(API_URL);
console.log(window.location.hostname);


export const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500";
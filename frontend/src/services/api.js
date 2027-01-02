
// const API_KEY = "770bf87e19824b83930267d20c591f39";
// const BASE_URL = "https://api.themoviedb.org/3";

// export const getPopularMovie = async () => {
//     const response = await fetch(
//         `${BASE_URL}/movie/popular?api_key=${API_KEY.trim()}`
//     );

//     if (!response.ok) {
//         throw new Error(`API error: ${response.status}`);
//     }

//     const data = await response.json();
//     return data.results;
// };

// export const searchMovie = async (query) => {
//     const response = await fetch(
//         `${BASE_URL}/search/movie?api_key=${API_KEY.trim()}&query=${encodeURIComponent(query)}`
//     );

//     if (!response.ok) {
//         throw new Error(`API error: ${response.status}`);
//     }

//     const data = await response.json();
//     return data.results;
// };


// In-memory API cache

const cache = new Map();

// Cache for 5 minutes

const CACHE_DURATION = 5 * 60 * 1000;

// Maximum cached requests

const MAX_CACHE_SIZE = 40;


// Reusable request function

async function fetchMoviesData(params, signal) {

  const queryString =
    new URLSearchParams(params).toString();

  const url = `/api/movies?${queryString}`;

  // Check cached data

  const cached = cache.get(url);

  if (cached) {

    const isValid =
      Date.now() - cached.timestamp <
      CACHE_DURATION;

    if (isValid) {
      return cached.data;
    }

    cache.delete(url);

  }

  // Fetch fresh data

  const response = await fetch(url, {
    signal,
  });

  const data = await response.json();

  if (!response.ok) {

    throw new Error(
      data.error || "Failed to fetch movies."
    );

  }

  // Avoid unlimited cache growth

  if (cache.size >= MAX_CACHE_SIZE) {

    const oldestKey =
      cache.keys().next().value;

    cache.delete(oldestKey);

  }

  // Store response

  cache.set(url, {

    data,

    timestamp: Date.now(),

  });

  return data;

}


// Popular movies

export async function getPopularMovie(signal) {

  const data = await fetchMoviesData(
    {
      type: "popular",
    },
    signal
  );

  return data.results || [];

}


// Search movies

export async function searchMovie(query, signal) {

  const data = await fetchMoviesData(
    {
      type: "search",
      query: query.trim(),
    },
    signal
  );

  return data.results || [];

}


// Movie details

export async function getMovieDetails(
  movieId,
  signal
) {

  const data = await fetchMoviesData(
    {
      type: "details",
      id: movieId,
    },
    signal
  );

  return data;

}
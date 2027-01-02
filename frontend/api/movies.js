export default async function handler(
  req,
  res,
  apiKey = globalThis.process.env.TMDB_API_KEY
) {

  const send = (status, data) => {

    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });

    res.end(JSON.stringify(data));

  };

  // Allow GET requests only

  if (req.method !== "GET") {

    return send(405, {
      error: "Method not allowed.",
    });

  }

  // Check API configuration

  if (!apiKey || !apiKey.trim()) {

    return send(500, {
      error: "TMDB API key is missing. Check .env.local.",
    });

  }

  const requestURL = new URL(
    req.url,
    "http://localhost"
  );

  const type =
    requestURL.searchParams.get("type");

  const query =
    requestURL.searchParams.get("query")?.trim();

  const movieId =
    requestURL.searchParams.get("id");

  const baseURL =
    "https://api.themoviedb.org/3";

  let endpoint;

  // Popular Movies

  if (type === "popular") {

    endpoint = new URL(
      `${baseURL}/movie/popular`
    );

  }

  // Search Movies

  else if (type === "search") {

    if (!query || query.length > 150) {

      return send(400, {
        error: "Invalid search query.",
      });

    }

    endpoint = new URL(
      `${baseURL}/search/movie`
    );

    endpoint.searchParams.set("query", query);

    endpoint.searchParams.set(
      "include_adult",
      "false"
    );

  }

  // Movie Details

  else if (type === "details") {

    if (!movieId || !/^[1-9]\d{0,9}$/.test(movieId)) {

      return send(400, {
        error: "Invalid movie ID.",
      });

    }

    endpoint = new URL(
      `${baseURL}/movie/${movieId}`
    );

    endpoint.searchParams.set(
      "append_to_response",
      "videos,credits"
    );

  }

  else {

    return send(400, {
      error: "Invalid request type.",
    });

  }

  endpoint.searchParams.set(
    "api_key",
    apiKey.trim()
  );

  endpoint.searchParams.set(
    "language",
    "en-US"
  );

  try {

    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {

      if (response.status === 401) {

        return send(502, {
          error: "Invalid TMDB API key.",
        });

      }

      if (response.status === 429) {

        return send(429, {
          error: "Too many requests. Try again later.",
        });

      }

      return send(502, {
        error: "Movie service unavailable.",
      });

    }

    const data = await response.json();

    // Return movie details

    if (type === "details") {

      const trailers =
        data.videos?.results?.filter(
          (video) =>
            video.type === "Trailer" &&
            video.site === "YouTube" &&
            /^[\w-]{11}$/.test(video.key)
        ) || [];

      const trailer =
        trailers.find((video) => video.official) ||
        trailers[0];

      const director =
        data.credits?.crew?.find(
          (person) => person.job === "Director"
        );

      const cast =
        data.credits?.cast
          ?.slice(0, 5)
          .map((person) => person.name) || [];

      return send(200, {

        runtime: data.runtime,

        genres: data.genres || [],

        trailer: trailer?.key || null,

        director: director?.name || null,

        cast,

      });

    }

    // Return movie list

    return send(200, {

      results: (data.results || []).filter(
        (movie) => !movie.adult
      ),

    });

  } catch {

    return send(502, {

      error:
        "Unable to connect to the movie service.",

    });

  }
}
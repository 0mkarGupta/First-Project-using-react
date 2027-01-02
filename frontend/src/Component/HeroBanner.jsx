
import { useState, useEffect } from "react";
import {
  Star,
  Heart,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  TrendingUp,
  Pause,
  Play,
} from "lucide-react";

import { useMovieContext } from "../contexts/MovieContext";

import "../css/HeroBanner.css";

// TMDB movie genre IDs

const genreMap = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

function HeroBanner({ movies = [] }) {

  const [currentIndex, setCurrentIndex] = useState(0);

  const [isPaused, setIsPaused] = useState(() =>
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  );

  const [isHovered, setIsHovered] = useState(false);

  const [hasFocus, setHasFocus] = useState(false);

  const { isfav, addtofav, removefav } = useMovieContext();

  // Select first five movies with backdrop images

  const featuredMovies = movies
    .filter((movie) => movie.backdrop_path)
    .slice(0, 5);

  const movieCount = featuredMovies.length;

  // Automatic slideshow

  useEffect(() => {

    if (
      movieCount <= 1 ||
      isPaused ||
      isHovered ||
      hasFocus
    ) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentIndex(
        (previous) => (previous + 1) % movieCount
      );
    }, 7000);

    return () => clearInterval(timer);

  }, [movieCount, isPaused, isHovered, hasFocus]);

  if (movieCount === 0) {
    return null;
  }

  const index = currentIndex % movieCount;

  const movie = featuredMovies[index];

  const favorite = isfav(movie.id);

  // Previous movie

  const previousSlide = () => {
    setCurrentIndex(
      (index - 1 + movieCount) % movieCount
    );
  };

  // Next movie

  const nextSlide = () => {
    setCurrentIndex(
      (index + 1) % movieCount
    );
  };

  // Add or remove favourite

  const handleFavourite = () => {

    if (favorite) {
      removefav(movie.id);
    } else {
      addtofav(movie);
    }
  };

  // Convert genre IDs into readable names

  const genres = (movie.genre_ids || [])
    .map((id) => genreMap[id])
    .filter(Boolean)
    .slice(0, 3);

  return (
    <section
      className="hero-banner"
      aria-label="Featured movies"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHasFocus(false);
        }
      }}
    >

      {/* Background Image */}

      <div className="hero-background">

        <img
          key={movie.id}
          src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
          alt=""
          fetchPriority="high"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

      </div>

      {/* Gradient Overlay */}

      <div className="hero-gradient"></div>

      {/* Movie Information */}

      <div className="hero-content" key={movie.id}>

        <div className="hero-badge">
          <TrendingUp size={17} />
          FEATURED MOVIE
        </div>

        <h1 className="hero-title">
          {movie.title}
        </h1>

        {/* Rating and Release Year */}

        <div className="hero-meta">

          <span className="hero-rating">
            <Star
              size={19}
              fill="currentColor"
            />

            {movie.vote_average > 0
              ? movie.vote_average.toFixed(1)
              : "NR"}
          </span>

          {movie.release_date && (
            <span className="hero-year">
              <CalendarDays size={17} />
              {movie.release_date.split("-")[0]}
            </span>
          )}

        </div>

        {/* Genres */}

        <div className="hero-genres">

          {genres.map((genre) => (
            <span
              key={genre}
              className="hero-genre"
            >
              {genre}
            </span>
          ))}

        </div>

        {/* Movie Description */}

        <p className="hero-description">
          {movie.overview ||
            "No description available for this movie."}
        </p>

        {/* Action Buttons */}

        <div className="hero-actions">

          <button
            type="button"
            className={`hero-favourite ${
              favorite ? "saved" : ""
            }`}
            onClick={handleFavourite}
            aria-pressed={favorite}
          >
            <Heart
              size={20}
              fill={favorite ? "currentColor" : "none"}
            />

            {favorite
              ? "Added to Favourites"
              : "Add to Favourites"}
          </button>

          <a
            className="hero-info-button"
            href={`https://www.themoviedb.org/movie/${movie.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            More Info
            <ChevronRight size={19} />
          </a>

        </div>

      </div>

      {/* Carousel Controls */}

      {movieCount > 1 && (

        <div className="hero-controls">

          <button
            type="button"
            className="hero-arrow"
            onClick={previousSlide}
            aria-label="Previous movie"
          >
            <ChevronLeft size={23} />
          </button>

          {/* Slide Indicators */}

          <div className="hero-indicators">

            {featuredMovies.map((item, i) => (

              <button
                type="button"
                key={item.id}
                className={`hero-dot ${
                  index === i ? "active" : ""
                }`}
                onClick={() => setCurrentIndex(i)}
                aria-label={`Show ${item.title}`}
                aria-pressed={index === i}
              />

            ))}

          </div>

          <button
            type="button"
            className="hero-arrow"
            onClick={nextSlide}
            aria-label="Next movie"
          >
            <ChevronRight size={23} />
          </button>

          <button
            type="button"
            className="hero-arrow"
            onClick={() => setIsPaused(!isPaused)}
            aria-label={
              isPaused
                ? "Play slideshow"
                : "Pause slideshow"
            }
          >
            {isPaused
              ? <Play size={17} />
              : <Pause size={17} />}
          </button>

        </div>

      )}

    </section>
  );
}

export default HeroBanner; 

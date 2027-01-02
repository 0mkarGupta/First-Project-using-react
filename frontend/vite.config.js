import { defineConfig, loadEnv } from "vite";

import react from "@vitejs/plugin-react";

import moviesHandler from "./api/movies.js";

export default defineConfig(({ mode }) => {

  const env = loadEnv(
    mode,
    ".",
    "TMDB_"
  );

  function setupMovieAPI(server) {

    server.middlewares.use(
      "/api/movies",

      (req, res) => {

        moviesHandler(
          req,
          res,
          env.TMDB_API_KEY || ""
        );

      }
    );

  }

  return {

    plugins: [

      react(),

      {

        name: "frameplay-movie-api",

        configureServer: setupMovieAPI,

        configurePreviewServer: setupMovieAPI,

      },

    ],

  };

});
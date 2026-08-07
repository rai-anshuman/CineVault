-- =========================================================
-- CineVault Database Schema
-- Import this file in phpMyAdmin (or run via MySQL CLI)
-- =========================================================

CREATE DATABASE IF NOT EXISTS cinevault
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE cinevault;

-- ---------------------------------------------------------
-- Table: movies
-- Stores every movie the user has imported from TMDb
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS movies (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tmdb_id       INT UNSIGNED NOT NULL,
    title         VARCHAR(255) NOT NULL,
    director      VARCHAR(255) DEFAULT NULL,
    release_year  SMALLINT UNSIGNED DEFAULT NULL,
    genre         VARCHAR(255) DEFAULT NULL,
    poster_url    VARCHAR(500) DEFAULT NULL,
    backdrop_url  VARCHAR(500) DEFAULT NULL,
    runtime       SMALLINT UNSIGNED DEFAULT NULL,
    overview      TEXT,
    tmdb_rating   DECIMAL(3,1) DEFAULT NULL,
    user_rating   DECIMAL(2,1) DEFAULT NULL,
    watched       TINYINT(1) NOT NULL DEFAULT 0,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_tmdb_id (tmdb_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------
-- Table: watchlist
-- Movies the user wants to watch later
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS watchlist (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_id   INT UNSIGNED NOT NULL,
    added_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_movie (movie_id),
    CONSTRAINT fk_watchlist_movie
        FOREIGN KEY (movie_id) REFERENCES movies(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------
-- Table: diary
-- A log of movies the user has actually watched
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS diary (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_id      INT UNSIGNED NOT NULL,
    watched_date  DATE NOT NULL,
    rating        DECIMAL(2,1) DEFAULT NULL,
    notes         TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_diary_movie
        FOREIGN KEY (movie_id) REFERENCES movies(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

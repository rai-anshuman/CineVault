<?php
/**
 * config.php
 * ---------------------------------------------------------
 * Central configuration for CineVault.
 * This is the ONLY file that should hold secrets.
 * It is never sent to the browser directly - only PHP
 * files include it and use the values server-side.
 * ---------------------------------------------------------
 */

// ---- TMDb API -------------------------------------------------
// Get a free API key (v3 auth) at:
// https://www.themoviedb.org/settings/api
define('TMDB_API_KEY', 'YOUR_API_KEY_HERE');

define('TMDB_BASE_URL', 'https://api.themoviedb.org/3');
define('TMDB_IMAGE_BASE', 'https://image.tmdb.org/t/p/');

// Common image sizes used across the site
define('TMDB_POSTER_SIZE', 'w500');
define('TMDB_BACKDROP_SIZE', 'original');

// ---- Database ---------------------------------------------------
define('DB_HOST', 'localhost');
define('DB_NAME', 'cinevault');
define('DB_USER', 'root');
define('DB_PASS', ''); // Default XAMPP MySQL password is empty

// ---- App settings -------------------------------------------------
define('APP_NAME', 'CineVault');

// Show PHP errors only while developing. Set to 0 for production.
error_reporting(E_ALL);
ini_set('display_errors', 0); // never show raw PHP warnings to the user

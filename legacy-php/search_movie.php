<?php
/**
 * search_movie.php
 * ---------------------------------------------------------
 * AJAX endpoint (GET). Searches TMDb for movies matching
 * ?q=... and returns a lightweight JSON array of results.
 * The TMDb API key never reaches the browser - only this
 * PHP file talks to TMDb.
 * ---------------------------------------------------------
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

header('Content-Type: application/json');

$query = trim($_GET['q'] ?? '');

if ($query === '') {
    echo json_encode(['success' => false, 'message' => 'Please enter a movie title to search.']);
    exit;
}

if (TMDB_API_KEY === 'YOUR_API_KEY_HERE' || TMDB_API_KEY === '') {
    echo json_encode(['success' => false, 'message' => 'TMDb API key is missing. Add it to config.php.']);
    exit;
}

$data = tmdb_request('/search/movie', [
    'query'         => $query,
    'include_adult' => 'false',
    'language'      => 'en-US',
    'page'          => 1,
]);

if ($data === null) {
    echo json_encode(['success' => false, 'message' => 'Could not connect to TMDb.']);
    exit;
}

$results = [];
foreach (($data['results'] ?? []) as $movie) {
    // Skip entries with no title at all (rare, but guard anyway)
    if (empty($movie['title'])) {
        continue;
    }

    $releaseYear = !empty($movie['release_date'])
        ? (int) substr($movie['release_date'], 0, 4)
        : null;

    $results[] = [
        'tmdb_id'      => $movie['id'],
        'title'        => $movie['title'],
        'release_year' => $releaseYear,
        'tmdb_rating'  => $movie['vote_average'] ?? null,
        'overview'     => $movie['overview'] ?? '',
        'poster_url'   => !empty($movie['poster_path'])
            ? tmdb_image($movie['poster_path'], TMDB_POSTER_SIZE)
            : null,
    ];
}

echo json_encode(['success' => true, 'results' => $results]);

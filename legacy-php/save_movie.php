<?php
/**
 * save_movie.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Given a tmdb_id, fetches full detail
 * + credits from TMDb and inserts the movie into MySQL.
 * Prevents duplicate imports via the UNIQUE(tmdb_id) column.
 * ---------------------------------------------------------
 */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/functions.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$tmdbId = filter_input(INPUT_POST, 'tmdb_id', FILTER_VALIDATE_INT);

if (!$tmdbId) {
    echo json_encode(['success' => false, 'message' => 'Invalid movie selected.']);
    exit;
}

// ---- Check for an existing import first --------------------------------
$check = $pdo->prepare('SELECT id FROM movies WHERE tmdb_id = :tmdb_id LIMIT 1');
$check->execute([':tmdb_id' => $tmdbId]);

if ($check->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Movie already exists in CineVault.']);
    exit;
}

// ---- Fetch full movie details + credits from TMDb in one call ----------
$details = tmdb_request('/movie/' . $tmdbId, [
    'append_to_response' => 'credits',
    'language'            => 'en-US',
]);

if ($details === null) {
    echo json_encode(['success' => false, 'message' => 'Could not connect to TMDb.']);
    exit;
}

if (empty($details['title'])) {
    echo json_encode(['success' => false, 'message' => 'Movie not found.']);
    exit;
}

// ---- Extract the director from the crew list ----------------------------
$director = null;
if (!empty($details['credits']['crew'])) {
    foreach ($details['credits']['crew'] as $person) {
        if (($person['job'] ?? '') === 'Director') {
            $director = $person['name'];
            break;
        }
    }
}

// ---- Genres as a comma separated string ----------------------------
$genres = [];
foreach (($details['genres'] ?? []) as $g) {
    $genres[] = $g['name'];
}
$genreString = implode(', ', $genres) ?: null;

$releaseYear = !empty($details['release_date'])
    ? (int) substr($details['release_date'], 0, 4)
    : null;

$posterUrl = !empty($details['poster_path'])
    ? tmdb_image($details['poster_path'], TMDB_POSTER_SIZE)
    : null;

$backdropUrl = !empty($details['backdrop_path'])
    ? tmdb_image($details['backdrop_path'], TMDB_BACKDROP_SIZE, true)
    : null;

// ---- Insert into the database ----------------------------
try {
    $stmt = $pdo->prepare('
        INSERT INTO movies
            (tmdb_id, title, director, release_year, genre, poster_url, backdrop_url, runtime, overview, tmdb_rating, user_rating, watched)
        VALUES
            (:tmdb_id, :title, :director, :release_year, :genre, :poster_url, :backdrop_url, :runtime, :overview, :tmdb_rating, NULL, 0)
    ');

    $stmt->execute([
        ':tmdb_id'      => $tmdbId,
        ':title'        => $details['title'],
        ':director'     => $director,
        ':release_year' => $releaseYear,
        ':genre'        => $genreString,
        ':poster_url'   => $posterUrl,
        ':backdrop_url' => $backdropUrl,
        ':runtime'      => $details['runtime'] ?? null,
        ':overview'     => $details['overview'] ?? null,
        ':tmdb_rating'  => $details['vote_average'] ?? null,
    ]);

    echo json_encode([
        'success'  => true,
        'message'  => 'Movie added successfully.',
        'movie_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (PDOException $e) {
    // Handle the rare race condition where the unique constraint fires
    if ((int) $e->errorInfo[1] === 1062) {
        echo json_encode(['success' => false, 'message' => 'Movie already exists in CineVault.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Could not save movie.']);
    }
}

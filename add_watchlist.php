<?php
/**
 * add_watchlist.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Adds a movie to the watchlist table.
 * Does nothing if it's already there (UNIQUE constraint).
 * ---------------------------------------------------------
 */

require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$movieId = filter_input(INPUT_POST, 'movie_id', FILTER_VALIDATE_INT);

if (!$movieId) {
    echo json_encode(['success' => false, 'message' => 'Invalid movie.']);
    exit;
}

$movieCheck = $pdo->prepare('SELECT id FROM movies WHERE id = :id');
$movieCheck->execute([':id' => $movieId]);
if (!$movieCheck->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Movie not found.']);
    exit;
}

$existing = $pdo->prepare('SELECT id FROM watchlist WHERE movie_id = :id');
$existing->execute([':id' => $movieId]);
if ($existing->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Movie is already in your watchlist.']);
    exit;
}

try {
    $stmt = $pdo->prepare('INSERT INTO watchlist (movie_id) VALUES (:id)');
    $stmt->execute([':id' => $movieId]);
    echo json_encode(['success' => true, 'message' => 'Added to watchlist.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Could not update watchlist.']);
}

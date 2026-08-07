<?php
/**
 * remove_watchlist.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Removes a movie from the watchlist.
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

try {
    $stmt = $pdo->prepare('DELETE FROM watchlist WHERE movie_id = :id');
    $stmt->execute([':id' => $movieId]);

    if ($stmt->rowCount() === 0) {
        echo json_encode(['success' => false, 'message' => 'Movie was not in your watchlist.']);
        exit;
    }

    echo json_encode(['success' => true, 'message' => 'Removed from watchlist.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Could not update watchlist.']);
}

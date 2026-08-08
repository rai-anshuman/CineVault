<?php
/**
 * rate_movie.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Updates only the user_rating column.
 * Never touches tmdb_rating.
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
$rating  = filter_input(INPUT_POST, 'rating', FILTER_VALIDATE_FLOAT);

if (!$movieId || $rating === null || $rating < 0.5 || $rating > 5) {
    echo json_encode(['success' => false, 'message' => 'Invalid rating value.']);
    exit;
}

// Snap to the nearest 0.5 to keep the 0.5-5 star scale consistent
$rating = round($rating * 2) / 2;

try {
    $stmt = $pdo->prepare('UPDATE movies SET user_rating = :rating WHERE id = :id');
    $stmt->execute([':rating' => $rating, ':id' => $movieId]);

    if ($stmt->rowCount() === 0) {
        echo json_encode(['success' => false, 'message' => 'Movie not found.']);
        exit;
    }

    echo json_encode(['success' => true, 'message' => 'Rating saved.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Could not save rating.']);
}

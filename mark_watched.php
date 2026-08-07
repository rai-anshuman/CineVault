<?php
/**
 * mark_watched.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Toggles the 'watched' flag for a movie.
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
$watched = filter_input(INPUT_POST, 'watched', FILTER_VALIDATE_INT);

if (!$movieId || $watched === null || !in_array($watched, [0, 1], true)) {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit;
}

try {
    $stmt = $pdo->prepare('UPDATE movies SET watched = :watched WHERE id = :id');
    $stmt->execute([':watched' => $watched, ':id' => $movieId]);

    if ($stmt->rowCount() === 0) {
        // rowCount can be 0 if the value didn't change - confirm the movie exists
        $exists = $pdo->prepare('SELECT id FROM movies WHERE id = :id');
        $exists->execute([':id' => $movieId]);
        if (!$exists->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Movie not found.']);
            exit;
        }
    }

    $message = $watched === 1 ? 'Marked as watched.' : 'Marked as not watched.';
    echo json_encode(['success' => true, 'message' => $message]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Could not update movie.']);
}

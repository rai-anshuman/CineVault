<?php
/**
 * delete_movie.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Deletes a movie from the library.
 * watchlist and diary rows are removed automatically via
 * ON DELETE CASCADE foreign keys.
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
    $stmt = $pdo->prepare('DELETE FROM movies WHERE id = :id');
    $stmt->execute([':id' => $movieId]);

    if ($stmt->rowCount() === 0) {
        echo json_encode(['success' => false, 'message' => 'Movie not found.']);
        exit;
    }

    echo json_encode(['success' => true, 'message' => 'Movie removed from CineVault.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Could not delete movie.']);
}

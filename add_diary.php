<?php
/**
 * add_diary.php
 * ---------------------------------------------------------
 * AJAX endpoint (POST). Adds a diary entry for a movie.
 * Also marks the movie as watched and, if a rating was
 * supplied, copies it onto the movie's user_rating.
 * ---------------------------------------------------------
 */

require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$movieId     = filter_input(INPUT_POST, 'movie_id', FILTER_VALIDATE_INT);
$watchedDate = trim($_POST['watched_date'] ?? '');
$rating      = $_POST['rating'] ?? '';
$notes       = trim($_POST['notes'] ?? '');

if (!$movieId) {
    echo json_encode(['success' => false, 'message' => 'Invalid movie.']);
    exit;
}

// Validate date format (YYYY-MM-DD)
$dateObj = DateTime::createFromFormat('Y-m-d', $watchedDate);
if (!$dateObj || $dateObj->format('Y-m-d') !== $watchedDate) {
    echo json_encode(['success' => false, 'message' => 'Please choose a valid watched date.']);
    exit;
}

$ratingValue = null;
if ($rating !== '') {
    $ratingValue = filter_var($rating, FILTER_VALIDATE_FLOAT);
    if ($ratingValue === false || $ratingValue < 0.5 || $ratingValue > 5) {
        echo json_encode(['success' => false, 'message' => 'Invalid rating value.']);
        exit;
    }
    $ratingValue = round($ratingValue * 2) / 2;
}

if (strlen($notes) > 5000) {
    echo json_encode(['success' => false, 'message' => 'Notes are too long.']);
    exit;
}

$movieCheck = $pdo->prepare('SELECT id FROM movies WHERE id = :id');
$movieCheck->execute([':id' => $movieId]);
if (!$movieCheck->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Movie not found.']);
    exit;
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare('
        INSERT INTO diary (movie_id, watched_date, rating, notes)
        VALUES (:movie_id, :watched_date, :rating, :notes)
    ');
    $stmt->execute([
        ':movie_id'     => $movieId,
        ':watched_date' => $watchedDate,
        ':rating'       => $ratingValue,
        ':notes'        => $notes !== '' ? $notes : null,
    ]);

    // Mark the movie as watched, and sync the rating if one was given
    if ($ratingValue !== null) {
        $update = $pdo->prepare('UPDATE movies SET watched = 1, user_rating = :rating WHERE id = :id');
        $update->execute([':rating' => $ratingValue, ':id' => $movieId]);
    } else {
        $update = $pdo->prepare('UPDATE movies SET watched = 1 WHERE id = :id');
        $update->execute([':id' => $movieId]);
    }

    $pdo->commit();

    echo json_encode(['success' => true, 'message' => 'Diary entry added.']);
} catch (PDOException $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'message' => 'Could not save diary entry.']);
}

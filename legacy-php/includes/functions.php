<?php
/**
 * includes/functions.php
 * ---------------------------------------------------------
 * Small reusable helper functions shared by every page.
 * ---------------------------------------------------------
 */

/**
 * Perform a GET request to the TMDb API using cURL.
 * Returns a decoded associative array, or null on failure.
 */
function tmdb_request(string $endpoint, array $params = []): ?array
{
    $params['api_key'] = TMDB_API_KEY;
    $url = TMDB_BASE_URL . $endpoint . '?' . http_build_query($params);

    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_HTTPHEADER     => ['Accept: application/json'],
    ]);

    $response  = curl_exec($ch);
    $httpCode  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError || $response === false) {
        return null; // network failure
    }

    if ($httpCode !== 200) {
        return null; // TMDb returned an error (bad key, not found, etc.)
    }

    $decoded = json_decode($response, true);
    if (!is_array($decoded)) {
        return null; // invalid JSON
    }

    return $decoded;
}

/**
 * Build a full TMDb image URL, or return a local placeholder
 * if no image path was provided.
 */
function tmdb_image(?string $path, string $size = TMDB_POSTER_SIZE, bool $isBackdrop = false): string
{
    if (empty($path)) {
        return $isBackdrop
            ? 'assets/img-placeholder-backdrop.svg'
            : 'assets/img-placeholder-poster.svg';
    }
    return TMDB_IMAGE_BASE . $size . $path;
}

/**
 * Safely echo a value as HTML-escaped text.
 */
function e($value): string
{
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES, 'UTF-8');
}

/**
 * Render a 0.5 - 5 star rating as HTML using filled / half / empty stars.
 */
function render_stars(?float $rating): string
{
    if ($rating === null) {
        return '<span class="stars stars-empty">Not rated</span>';
    }

    $rating = max(0, min(5, $rating));
    $full   = floor($rating);
    $half   = ($rating - $full) >= 0.5 ? 1 : 0;
    $empty  = 5 - $full - $half;

    $html = '<span class="stars" title="' . e($rating) . '/5">';
    for ($i = 0; $i < $full; $i++)  $html .= '★';
    if ($half) $html .= '⯨';
    for ($i = 0; $i < $empty; $i++) $html .= '☆';
    $html .= '</span>';

    return $html;
}

/**
 * Fetch every movie row from the database, most recently added first.
 */
function get_all_movies(PDO $pdo): array
{
    return $pdo->query('SELECT * FROM movies ORDER BY created_at DESC')->fetchAll();
}

/**
 * Fetch a single movie by its local database id.
 */
function get_movie(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM movies WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

/**
 * Redirect helper.
 */
function redirect(string $url): void
{
    header('Location: ' . $url);
    exit;
}

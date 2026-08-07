<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/functions.php';

$active = '';
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

if (!$id) {
    redirect('movies.php');
}

$movie = get_movie($pdo, $id);

if (!$movie) {
    redirect('movies.php');
}

// Is this movie already on the watchlist?
$wl = $pdo->prepare('SELECT id FROM watchlist WHERE movie_id = :id LIMIT 1');
$wl->execute([':id' => $id]);
$inWatchlist = (bool) $wl->fetch();

$backdrop = $movie['backdrop_url'] ?: 'assets/img-placeholder-backdrop.svg';
$poster   = $movie['poster_url'] ?: 'assets/img-placeholder-poster.svg';
$userRating = $movie['user_rating'] !== null ? (float) $movie['user_rating'] : 0.0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($movie['title']) ?> — CineVault</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php include __DIR__ . '/includes/navbar.php'; ?>

<section class="movie-hero" style="background-image:url('<?= e($backdrop) ?>');">
    <div class="movie-hero-inner">
        <div class="movie-hero-poster">
            <img src="<?= e($poster) ?>" alt="<?= e($movie['title']) ?> poster">
        </div>
        <div class="movie-hero-info">
            <h1><?= e($movie['title']) ?></h1>
            <div class="movie-hero-meta">
                <?php if ($movie['release_year']): ?><span><?= e($movie['release_year']) ?></span><?php endif; ?>
                <?php if ($movie['director']): ?><span>Dir. <?= e($movie['director']) ?></span><?php endif; ?>
                <?php if ($movie['runtime']): ?><span><?= e($movie['runtime']) ?> min</span><?php endif; ?>
                <?php if ($movie['genre']): ?><span><?= e($movie['genre']) ?></span><?php endif; ?>
                <?php if ($movie['tmdb_rating']): ?><span>★ <?= e(number_format((float)$movie['tmdb_rating'], 1)) ?> TMDb</span><?php endif; ?>
            </div>
        </div>
    </div>
</section>

<main class="movie-detail-body">
    <div>
        <div class="detail-card">
            <h3>Overview</h3>
            <p><?= $movie['overview'] ? e($movie['overview']) : 'No overview available for this movie.' ?></p>
        </div>

        <div class="detail-card">
            <h3>Details</h3>
            <div class="rating-row"><span>Director</span><span><?= e($movie['director'] ?: 'Unknown') ?></span></div>
            <div class="rating-row"><span>Release Year</span><span><?= e($movie['release_year'] ?: 'Unknown') ?></span></div>
            <div class="rating-row"><span>Genre</span><span><?= e($movie['genre'] ?: 'Unknown') ?></span></div>
            <div class="rating-row"><span>Runtime</span><span><?= $movie['runtime'] ? e($movie['runtime']) . ' minutes' : 'Unknown' ?></span></div>
            <div class="rating-row"><span>TMDb Rating</span><span><?= $movie['tmdb_rating'] ? '★ ' . e(number_format((float)$movie['tmdb_rating'], 1)) : 'N/A' ?></span></div>
        </div>
    </div>

    <div>
        <div class="detail-card">
            <h3>My Rating</h3>
            <div id="ratingWidget" class="rating-input" data-movie-id="<?= (int)$movie['id'] ?>" data-current-rating="<?= e($userRating) ?>">
                <button type="button" class="star-btn" data-value="1">★</button>
                <button type="button" class="star-btn" data-value="2">★</button>
                <button type="button" class="star-btn" data-value="3">★</button>
                <button type="button" class="star-btn" data-value="4">★</button>
                <button type="button" class="star-btn" data-value="5">★</button>
            </div>
            <p id="ratingLabel" style="margin-top:10px; font-size:13px; color:var(--text-faint);">
                <?= $movie['user_rating'] !== null ? e(number_format($userRating, 1)) . ' / 5' : 'Not rated yet' ?>
            </p>
            <p style="font-size:12px; color:var(--text-faint); margin-top:-4px;">Click a star to rate in whole numbers, or use the half-star options in the diary form for finer ratings.</p>
        </div>

        <div class="detail-card">
            <h3>Actions</h3>
            <div class="action-stack">
                <?php if ($inWatchlist): ?>
                    <button class="btn btn-secondary btn-block" disabled>In Watchlist ✓</button>
                <?php else: ?>
                    <button class="btn btn-secondary btn-block watchlist-add-btn" data-movie-id="<?= (int)$movie['id'] ?>">Add to Watchlist</button>
                <?php endif; ?>

                <button
                    id="watchedToggleBtn"
                    class="btn btn-primary btn-block"
                    data-movie-id="<?= (int)$movie['id'] ?>"
                    data-watched="<?= (int)$movie['watched'] ?>"
                >
                    <?= $movie['watched'] ? '✓ Watched' : 'Mark as Watched' ?>
                </button>

                <button
                    class="btn btn-outline btn-block"
                    data-open-diary-modal
                    data-movie-id="<?= (int)$movie['id'] ?>"
                    data-movie-title="<?= e($movie['title']) ?>"
                >
                    Add Diary Entry
                </button>

                <button
                    class="btn btn-danger btn-block delete-movie-btn"
                    data-movie-id="<?= (int)$movie['id'] ?>"
                    data-redirect="movies.php"
                >
                    Remove from CineVault
                </button>
            </div>
        </div>
    </div>
</main>

<footer class="site-footer">CineVault — your personal movie tracker, running locally.</footer>

<?php include __DIR__ . '/includes/diary_modal.php'; ?>

<script src="assets/js/app.js"></script>
</body>
</html>

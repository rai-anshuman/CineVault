<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/functions.php';

$active = 'home';

$totalWatched = (int) $pdo->query('SELECT COUNT(*) FROM movies WHERE watched = 1')->fetchColumn();
$totalWatchlist = (int) $pdo->query('SELECT COUNT(*) FROM watchlist')->fetchColumn();
$totalDiary = (int) $pdo->query('SELECT COUNT(*) FROM diary')->fetchColumn();
$avgRating = $pdo->query('SELECT AVG(user_rating) FROM movies WHERE user_rating IS NOT NULL')->fetchColumn();
$avgRating = $avgRating ? round((float)$avgRating, 1) : null;

$recentlyWatched = $pdo->query(
    'SELECT * FROM movies WHERE watched = 1 ORDER BY created_at DESC LIMIT 6'
)->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CineVault — Track Every Movie You Watch</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php include __DIR__ . '/includes/navbar.php'; ?>

<section class="hero">
    <span class="hero-eyebrow">Your personal cinema</span>
    <h1>Track Every Movie<br>You Watch.</h1>
    <p class="lead">Build your personal movie diary, rate films, create watchlists, and never forget what you've seen.</p>
    <div class="hero-actions">
        <a href="search.php" class="btn btn-primary">Search Movies</a>
        <a href="movies.php" class="btn btn-secondary">My Library</a>
    </div>
</section>

<div class="film-strip"></div>

<div class="stats-grid">
    <div class="stat-card">
        <div class="stat-value"><?= e($totalWatched) ?></div>
        <div class="stat-label">Movies Watched</div>
    </div>
    <div class="stat-card">
        <div class="stat-value"><?= e($totalWatchlist) ?></div>
        <div class="stat-label">Watchlist</div>
    </div>
    <div class="stat-card">
        <div class="stat-value"><?= e($totalDiary) ?></div>
        <div class="stat-label">Diary Entries</div>
    </div>
    <div class="stat-card">
        <div class="stat-value"><?= $avgRating !== null ? e($avgRating) : '—' ?></div>
        <div class="stat-label">Average Rating</div>
    </div>
</div>

<main class="container">
    <section class="section">
        <div class="section-head">
            <h2>Recently Watched</h2>
            <a href="movies.php" class="see-all">View Library →</a>
        </div>

        <?php if (empty($recentlyWatched)): ?>
            <div class="empty-state">
                <div class="empty-icon">🎞️</div>
                <h3>Nothing watched yet</h3>
                <p>Search for a movie and mark it as watched to see it here.</p>
                <a href="search.php" class="btn btn-primary" style="margin-top:14px;">Search Movies</a>
            </div>
        <?php else: ?>
            <div class="movie-grid">
                <?php foreach ($recentlyWatched as $m): ?>
                    <a class="movie-card" href="movie.php?id=<?= (int)$m['id'] ?>">
                        <div class="poster-wrap">
                            <img src="<?= e($m['poster_url'] ?: 'assets/img-placeholder-poster.svg') ?>" alt="<?= e($m['title']) ?> poster" loading="lazy">
                            <span class="watched-badge">WATCHED</span>
                        </div>
                        <div class="movie-card-body">
                            <div class="movie-card-title"><?= e($m['title']) ?></div>
                            <div class="movie-card-meta"><?= e($m['release_year'] ?: '—') ?> · <?= e($m['genre'] ?: 'Unknown genre') ?></div>
                            <div class="movie-card-footer">
                                <?= render_stars($m['user_rating'] !== null ? (float)$m['user_rating'] : null) ?>
                            </div>
                        </div>
                    </a>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </section>
</main>

<footer class="site-footer">CineVault — your personal movie tracker, running locally.</footer>

<script src="assets/js/app.js"></script>
</body>
</html>

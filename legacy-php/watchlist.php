<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/functions.php';

$active = 'watchlist';

$items = $pdo->query('
    SELECT m.*, w.added_at
    FROM watchlist w
    JOIN movies m ON m.id = w.movie_id
    ORDER BY w.added_at DESC
')->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Watchlist — CineVault</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php include __DIR__ . '/includes/navbar.php'; ?>

<main class="container">
    <section class="section">
        <div class="section-head">
            <h2>Watchlist</h2>
        </div>
        <p class="section-sub"><?= count($items) ?> movie<?= count($items) === 1 ? '' : 's' ?> queued up to watch</p>

        <?php if (empty($items)): ?>
            <div class="empty-state">
                <div class="empty-icon">🍿</div>
                <h3>Your watchlist is empty</h3>
                <p>Add movies you want to watch from any movie page.</p>
                <a href="search.php" class="btn btn-primary" style="margin-top:14px;">Search Movies</a>
            </div>
        <?php else: ?>
            <div class="movie-grid">
                <?php foreach ($items as $m): ?>
                    <div class="movie-card" data-watchlist-row>
                        <a href="movie.php?id=<?= (int)$m['id'] ?>">
                            <div class="poster-wrap">
                                <img src="<?= e($m['poster_url'] ?: 'assets/img-placeholder-poster.svg') ?>" alt="<?= e($m['title']) ?> poster" loading="lazy">
                            </div>
                        </a>
                        <div class="movie-card-body">
                            <a href="movie.php?id=<?= (int)$m['id'] ?>">
                                <div class="movie-card-title"><?= e($m['title']) ?></div>
                            </a>
                            <div class="movie-card-meta"><?= e($m['release_year'] ?: '—') ?> · <?= e($m['genre'] ?: 'Unknown genre') ?></div>
                            <button class="btn btn-danger btn-sm btn-block watchlist-remove-btn" data-movie-id="<?= (int)$m['id'] ?>" style="margin-top:10px;">
                                Remove from Watchlist
                            </button>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </section>
</main>

<footer class="site-footer">CineVault — your personal movie tracker, running locally.</footer>

<script src="assets/js/app.js"></script>
</body>
</html>

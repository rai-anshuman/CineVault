<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/functions.php';

$active = 'movies';
$movies = get_all_movies($pdo);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Library — CineVault</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php include __DIR__ . '/includes/navbar.php'; ?>

<main class="container">
    <section class="section">
        <div class="section-head">
            <h2>My Library</h2>
            <a href="search.php" class="see-all">+ Add Movie</a>
        </div>
        <p class="section-sub"><?= count($movies) ?> movie<?= count($movies) === 1 ? '' : 's' ?> in your collection</p>

        <?php if (empty($movies)): ?>
            <div class="empty-state">
                <div class="empty-icon">📼</div>
                <h3>Your library is empty</h3>
                <p>Search TMDb and add your first movie to CineVault.</p>
                <a href="search.php" class="btn btn-primary" style="margin-top:14px;">Search Movies</a>
            </div>
        <?php else: ?>
            <div class="movie-grid">
                <?php foreach ($movies as $m): ?>
                    <div class="movie-card">
                        <a href="movie.php?id=<?= (int)$m['id'] ?>" style="display:block;">
                            <div class="poster-wrap">
                                <img src="<?= e($m['poster_url'] ?: 'assets/img-placeholder-poster.svg') ?>" alt="<?= e($m['title']) ?> poster" loading="lazy">
                                <?php if ($m['tmdb_rating']): ?>
                                    <span class="tmdb-badge">★ <?= e(number_format((float)$m['tmdb_rating'], 1)) ?></span>
                                <?php endif; ?>
                                <?php if ($m['watched']): ?>
                                    <span class="watched-badge">WATCHED</span>
                                <?php endif; ?>
                            </div>
                        </a>
                        <div class="movie-card-body">
                            <a href="movie.php?id=<?= (int)$m['id'] ?>">
                                <div class="movie-card-title"><?= e($m['title']) ?></div>
                            </a>
                            <div class="movie-card-meta">
                                <?= e($m['director'] ?: 'Unknown director') ?> · <?= e($m['release_year'] ?: '—') ?>
                            </div>
                            <div class="movie-card-meta"><?= e($m['genre'] ?: 'Unknown genre') ?></div>
                            <div class="movie-card-footer">
                                <?= render_stars($m['user_rating'] !== null ? (float)$m['user_rating'] : null) ?>
                            </div>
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

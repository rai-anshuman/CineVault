<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/functions.php';

$active = 'diary';

$entries = $pdo->query('
    SELECT d.*, m.title, m.poster_url, m.id AS movie_id
    FROM diary d
    JOIN movies m ON m.id = d.movie_id
    ORDER BY d.watched_date DESC, d.created_at DESC
')->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diary — CineVault</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php include __DIR__ . '/includes/navbar.php'; ?>

<main class="container">
    <section class="section">
        <div class="section-head">
            <h2>Diary</h2>
        </div>
        <p class="section-sub"><?= count($entries) ?> entr<?= count($entries) === 1 ? 'y' : 'ies' ?> · newest first</p>

        <?php if (empty($entries)): ?>
            <div class="empty-state">
                <div class="empty-icon">📖</div>
                <h3>No diary entries yet</h3>
                <p>Open a movie in your library and log when you watched it.</p>
                <a href="movies.php" class="btn btn-primary" style="margin-top:14px;">Go to Library</a>
            </div>
        <?php else: ?>
            <div class="diary-timeline">
                <?php foreach ($entries as $entry): ?>
                    <?php
                        $date = new DateTime($entry['watched_date']);
                    ?>
                    <div class="diary-entry">
                        <a href="movie.php?id=<?= (int)$entry['movie_id'] ?>" class="poster-wrap">
                            <img src="<?= e($entry['poster_url'] ?: 'assets/img-placeholder-poster.svg') ?>" alt="<?= e($entry['title']) ?> poster" loading="lazy">
                        </a>
                        <div>
                            <div class="diary-date"><?= e($date->format('F j, Y')) ?></div>
                            <a href="movie.php?id=<?= (int)$entry['movie_id'] ?>">
                                <div class="diary-title"><?= e($entry['title']) ?></div>
                            </a>
                            <?= render_stars($entry['rating'] !== null ? (float)$entry['rating'] : null) ?>
                            <?php if (!empty($entry['notes'])): ?>
                                <div class="diary-notes"><?= nl2br(e($entry['notes'])) ?></div>
                            <?php endif; ?>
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

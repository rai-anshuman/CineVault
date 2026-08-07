<?php
// $active should be set by the including page: 'home' | 'movies' | 'search' | 'watchlist' | 'diary'
$active = $active ?? '';
function nav_class(string $key, string $active): string {
    return 'nav-link' . ($key === $active ? ' nav-link-active' : '');
}
?>
<header class="navbar">
    <div class="navbar-inner">
        <a href="index.php" class="brand">
            <span class="brand-icon">🎬</span>
            <span class="brand-text">CineVault</span>
        </a>

        <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation">
            <span></span><span></span><span></span>
        </button>

        <nav class="nav-links" id="navLinks">
            <a href="index.php" class="<?= nav_class('home', $active) ?>">Home</a>
            <a href="movies.php" class="<?= nav_class('movies', $active) ?>">Movies</a>
            <a href="search.php" class="<?= nav_class('search', $active) ?>">Search</a>
            <a href="watchlist.php" class="<?= nav_class('watchlist', $active) ?>">Watchlist</a>
            <a href="diary.php" class="<?= nav_class('diary', $active) ?>">Diary</a>
        </nav>
    </div>
</header>

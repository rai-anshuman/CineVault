<?php
$active = 'search';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Search Movies — CineVault</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php include __DIR__ . '/includes/navbar.php'; ?>

<section class="search-hero">
    <h1 style="font-size:44px;">Find your next movie.</h1>
    <p style="color:var(--text-muted); max-width:480px; margin:0 auto 24px;">Search The Movie Database and add anything straight to your CineVault library.</p>

    <form id="searchForm" class="search-form">
        <input
            type="text"
            id="searchInput"
            class="search-input"
            placeholder="Search for a movie..."
            autocomplete="off"
            required
        >
        <button type="submit" class="btn btn-primary">Search</button>
    </form>
</section>

<main class="container">
    <section class="section" style="padding-top:20px;">
        <p id="searchStatus" class="search-status" style="display:none;"></p>
        <div id="searchResults" class="search-results-grid"></div>
    </section>
</main>

<footer class="site-footer">CineVault — your personal movie tracker, running locally.</footer>

<script src="assets/js/app.js"></script>
</body>
</html>

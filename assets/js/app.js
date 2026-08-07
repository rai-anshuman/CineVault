/* =========================================================
   CineVault — app.js
   Vanilla JS: mobile nav, toasts, search, ratings, watchlist,
   diary modal. No frameworks.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    initNavToggle();
    initToast();
    initSearch();
    initAddToLibrary();
    initRatingWidgets();
    initWatchlistButtons();
    initWatchedToggle();
    initDiaryModal();
    initDeleteMovie();
});

/* ---------------------------------------------------------
   Toast notifications
--------------------------------------------------------- */
function initToast() {
    if (document.getElementById('cvToast')) return;
    const toast = document.createElement('div');
    toast.id = 'cvToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('cvToast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'toast show ' + (type === 'error' ? 'toast-error' : 'toast-success');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

/* ---------------------------------------------------------
   Mobile navbar toggle
--------------------------------------------------------- */
function initNavToggle() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!toggle || !links) return;
    toggle.addEventListener('click', () => links.classList.toggle('open'));
}

/* ---------------------------------------------------------
   Search page — queries TMDb through search_movie.php
--------------------------------------------------------- */
function initSearch() {
    const form = document.getElementById('searchForm');
    if (!form) return;

    const input = document.getElementById('searchInput');
    const status = document.getElementById('searchStatus');
    const grid = document.getElementById('searchResults');

    // Auto-run if a query is present in the URL (?q=...)
    const params = new URLSearchParams(window.location.search);
    if (params.get('q')) {
        input.value = params.get('q');
        runSearch(params.get('q'));
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (!q) return;
        const url = new URL(window.location.href);
        url.searchParams.set('q', q);
        window.history.replaceState({}, '', url);
        runSearch(q);
    });

    async function runSearch(query) {
        grid.innerHTML = '';
        status.textContent = 'Searching TMDb…';
        status.style.display = 'block';

        try {
            const res = await fetch('search_movie.php?q=' + encodeURIComponent(query));
            const data = await res.json();

            if (!data.success) {
                status.textContent = data.message || 'Could not connect to TMDb.';
                return;
            }

            if (!data.results || data.results.length === 0) {
                status.textContent = 'No movies found for "' + query + '".';
                return;
            }

            status.style.display = 'none';
            grid.innerHTML = data.results.map(renderResultCard).join('');
        } catch (err) {
            status.textContent = 'Could not connect to TMDb. Check your internet connection.';
        }
    }

    function renderResultCard(movie) {
        const poster = movie.poster_url || 'assets/img-placeholder-poster.svg';
        const year = movie.release_year || '—';
        const rating = movie.tmdb_rating ? movie.tmdb_rating.toFixed(1) : 'N/A';
        const overview = movie.overview ? escapeHtml(movie.overview) : 'No overview available.';

        return `
        <div class="result-card">
            <div class="poster-wrap"><img src="${poster}" alt="${escapeHtml(movie.title)} poster" loading="lazy"></div>
            <div class="result-card-body">
                <div class="result-card-title">${escapeHtml(movie.title)}</div>
                <div class="result-card-meta">${year} · ★ ${rating} TMDb</div>
                <div class="result-card-overview">${overview}</div>
                <button class="btn btn-primary btn-sm btn-block add-to-library-btn" data-tmdb-id="${movie.tmdb_id}">
                    Add to CineVault
                </button>
            </div>
        </div>`;
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/* ---------------------------------------------------------
   "Add to CineVault" — delegated so it works for dynamically
   added search result cards.
--------------------------------------------------------- */
function initAddToLibrary() {
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.add-to-library-btn');
        if (!btn) return;

        const tmdbId = btn.dataset.tmdbId;
        btn.disabled = true;
        const originalText = btn.textContent;
        btn.textContent = 'Adding…';

        try {
            const res = await fetch('save_movie.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: 'tmdb_id=' + encodeURIComponent(tmdbId),
            });
            const data = await res.json();

            if (data.success) {
                showToast(data.message || 'Movie added successfully.', 'success');
                btn.textContent = 'Added ✓';
            } else {
                showToast(data.message || 'Could not save movie.', 'error');
                btn.disabled = false;
                btn.textContent = originalText;
            }
        } catch (err) {
            showToast('Could not save movie. Please try again.', 'error');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    });
}

/* ---------------------------------------------------------
   Interactive star rating widget (movie.php)
--------------------------------------------------------- */
function initRatingWidgets() {
    const widget = document.getElementById('ratingWidget');
    if (!widget) return;

    const movieId = widget.dataset.movieId;
    const buttons = widget.querySelectorAll('.star-btn');
    const label = document.getElementById('ratingLabel');

    let current = parseFloat(widget.dataset.currentRating || '0');
    paint(current);

    buttons.forEach(btn => {
        const value = parseFloat(btn.dataset.value);

        btn.addEventListener('mouseenter', () => paint(value));
        btn.addEventListener('mouseleave', () => paint(current));

        btn.addEventListener('click', async () => {
            current = value;
            paint(current);
            await submitRating(movieId, value);
        });
    });

    function paint(upTo) {
        buttons.forEach(b => {
            const v = parseFloat(b.dataset.value);
            b.classList.toggle('active', v <= upTo);
        });
        if (label) label.textContent = upTo > 0 ? upTo.toFixed(1) + ' / 5' : 'Not rated yet';
    }

    async function submitRating(movieId, rating) {
        try {
            const res = await fetch('rate_movie.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `movie_id=${encodeURIComponent(movieId)}&rating=${encodeURIComponent(rating)}`,
            });
            const data = await res.json();
            if (data.success) {
                showToast('Rating saved.', 'success');
            } else {
                showToast(data.message || 'Could not save rating.', 'error');
            }
        } catch (err) {
            showToast('Could not save rating.', 'error');
        }
    }
}

/* ---------------------------------------------------------
   Watchlist add / remove buttons
--------------------------------------------------------- */
function initWatchlistButtons() {
    document.addEventListener('click', async (e) => {
        const addBtn = e.target.closest('.watchlist-add-btn');
        const removeBtn = e.target.closest('.watchlist-remove-btn');

        if (addBtn) {
            e.preventDefault();
            const movieId = addBtn.dataset.movieId;
            addBtn.disabled = true;
            try {
                const res = await fetch('add_watchlist.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: 'movie_id=' + encodeURIComponent(movieId),
                });
                const data = await res.json();
                showToast(data.message, data.success ? 'success' : 'error');
                if (data.success) {
                    addBtn.textContent = 'In Watchlist ✓';
                } else {
                    addBtn.disabled = false;
                }
            } catch (err) {
                showToast('Could not update watchlist.', 'error');
                addBtn.disabled = false;
            }
        }

        if (removeBtn) {
            e.preventDefault();
            const movieId = removeBtn.dataset.movieId;
            const card = removeBtn.closest('[data-watchlist-row]');
            removeBtn.disabled = true;
            try {
                const res = await fetch('remove_watchlist.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: 'movie_id=' + encodeURIComponent(movieId),
                });
                const data = await res.json();
                showToast(data.message, data.success ? 'success' : 'error');
                if (data.success && card) {
                    card.style.opacity = '0';
                    setTimeout(() => card.remove(), 200);
                } else {
                    removeBtn.disabled = false;
                }
            } catch (err) {
                showToast('Could not update watchlist.', 'error');
                removeBtn.disabled = false;
            }
        }
    });
}

/* ---------------------------------------------------------
   "Mark as Watched" toggle on movie.php
--------------------------------------------------------- */
function initWatchedToggle() {
    const btn = document.getElementById('watchedToggleBtn');
    if (!btn) return;

    btn.addEventListener('click', async () => {
        const movieId = btn.dataset.movieId;
        const newState = btn.dataset.watched === '1' ? 0 : 1;
        btn.disabled = true;

        try {
            const res = await fetch('mark_watched.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `movie_id=${encodeURIComponent(movieId)}&watched=${newState}`,
            });
            const data = await res.json();
            if (data.success) {
                btn.dataset.watched = String(newState);
                btn.textContent = newState === 1 ? '✓ Watched' : 'Mark as Watched';
                showToast(data.message, 'success');
            } else {
                showToast(data.message || 'Could not update movie.', 'error');
            }
        } catch (err) {
            showToast('Could not update movie.', 'error');
        }
        btn.disabled = false;
    });
}

/* ---------------------------------------------------------
   Add-to-diary modal (used on movie.php and diary.php)
--------------------------------------------------------- */
function initDiaryModal() {
    const openBtns = document.querySelectorAll('[data-open-diary-modal]');
    const overlay = document.getElementById('diaryModalOverlay');
    if (!overlay || openBtns.length === 0) return;

    const closeBtns = overlay.querySelectorAll('[data-close-modal]');
    const movieIdField = document.getElementById('diaryMovieId');
    const movieNameEl = document.getElementById('diaryModalMovieName');
    const dateField = document.getElementById('diaryDate');
    const form = document.getElementById('diaryForm');

    openBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            movieIdField.value = btn.dataset.movieId;
            if (movieNameEl) movieNameEl.textContent = btn.dataset.movieTitle || '';
            if (!dateField.value) {
                dateField.value = new Date().toISOString().split('T')[0];
            }
            overlay.classList.add('open');
        });
    });

    closeBtns.forEach(btn => btn.addEventListener('click', () => overlay.classList.remove('open')));
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('open');
    });

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;

            try {
                const res = await fetch('add_diary.php', {
                    method: 'POST',
                    body: new FormData(form),
                });
                const data = await res.json();
                if (data.success) {
                    showToast(data.message || 'Diary entry added.', 'success');
                    setTimeout(() => window.location.reload(), 700);
                } else {
                    showToast(data.message || 'Could not save diary entry.', 'error');
                    submitBtn.disabled = false;
                }
            } catch (err) {
                showToast('Could not save diary entry.', 'error');
                submitBtn.disabled = false;
            }
        });
    }
}

/* ---------------------------------------------------------
   Delete movie from library
--------------------------------------------------------- */
function initDeleteMovie() {
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.delete-movie-btn');
        if (!btn) return;

        if (!confirm('Remove this movie from CineVault? This also deletes its watchlist and diary entries.')) {
            return;
        }

        const movieId = btn.dataset.movieId;
        btn.disabled = true;

        try {
            const res = await fetch('delete_movie.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: 'movie_id=' + encodeURIComponent(movieId),
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message, 'success');
                const redirectTo = btn.dataset.redirect;
                if (redirectTo) {
                    setTimeout(() => window.location.href = redirectTo, 600);
                } else {
                    const card = btn.closest('.movie-card');
                    if (card) { card.style.opacity = '0'; setTimeout(() => card.remove(), 200); }
                }
            } else {
                showToast(data.message || 'Could not delete movie.', 'error');
                btn.disabled = false;
            }
        } catch (err) {
            showToast('Could not delete movie.', 'error');
            btn.disabled = false;
        }
    });
}

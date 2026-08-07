<div class="modal-overlay" id="diaryModalOverlay">
    <div class="modal-box">
        <h3>Add Diary Entry — <span id="diaryModalMovieName"></span></h3>
        <form id="diaryForm">
            <input type="hidden" name="movie_id" id="diaryMovieId">

            <div class="form-group">
                <label for="diaryDate">Watched Date</label>
                <input type="date" name="watched_date" id="diaryDate" required>
            </div>

            <div class="form-group">
                <label for="diaryRating">My Rating</label>
                <select name="rating" id="diaryRating">
                    <option value="">No rating</option>
                    <option value="0.5">0.5 ★</option>
                    <option value="1">1 ★</option>
                    <option value="1.5">1.5 ★</option>
                    <option value="2">2 ★</option>
                    <option value="2.5">2.5 ★</option>
                    <option value="3">3 ★</option>
                    <option value="3.5">3.5 ★</option>
                    <option value="4">4 ★</option>
                    <option value="4.5">4.5 ★</option>
                    <option value="5">5 ★</option>
                </select>
            </div>

            <div class="form-group">
                <label for="diaryNotes">Notes</label>
                <textarea name="notes" id="diaryNotes" rows="4" placeholder="What did you think?"></textarea>
            </div>

            <div class="modal-actions">
                <button type="button" class="btn btn-outline" data-close-modal>Cancel</button>
                <button type="submit" class="btn btn-primary">Save Entry</button>
            </div>
        </form>
    </div>
</div>

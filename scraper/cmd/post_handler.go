package main

import (
	"net/http"
	"strconv"

	"github.com/rusilkoirala/go-web-scraper/internal/database"
	"github.com/rusilkoirala/go-web-scraper/scraper/models"
	"github.com/rusilkoirala/go-web-scraper/scraper/utils"
)

// GetPostsHandler returns paginated posts as JSON.
// Query params: limit (default 20, max 100), offset (default 0)
func (apiCfg *apiConfig) GetPostsHandler(w http.ResponseWriter, r *http.Request) {
	limit := int32(20)
	offset := int32(0)

	if l := r.URL.Query().Get("limit"); l != "" {
		if v, err := strconv.Atoi(l); err == nil && v > 0 && v <= 100 {
			limit = int32(v)
		}
	}
	if o := r.URL.Query().Get("offset"); o != "" {
		if v, err := strconv.Atoi(o); err == nil && v >= 0 {
			offset = int32(v)
		}
	}

	posts, err := apiCfg.DB.GetPosts(r.Context(), database.GetPostsParams{
		Limit:  limit,
		Offset: offset,
	})
	if err != nil {
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, http.StatusOK, models.DbPostsToPosts(posts))
}

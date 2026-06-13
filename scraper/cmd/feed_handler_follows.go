package main

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
	"github.com/rusilkoirala/go-web-scraper/scraper/models"
	"github.com/rusilkoirala/go-web-scraper/scraper/utils"
)

func (apiCfg *apiConfig) CreateFeedFollowHandler(w http.ResponseWriter, r *http.Request, user database.User) {
	type parameters struct {
		FeedID uuid.UUID `json:"feed_id"`
	}
	decoder := json.NewDecoder(r.Body)

	param := parameters{}

	err := decoder.Decode(&param)
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	feed, err := apiCfg.DB.CreateFeedFollow(r.Context(), database.CreateFeedFollowParams{
		ID:        uuid.New(),
		CreatedAt: time.Now().UTC(),
		UpdatedAt: time.Now().UTC(),
		FeedID:    param.FeedID,
		UserID:    user.ID,
	})

	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, 201, models.DbfeedFollowstofeedFollows(feed))
}

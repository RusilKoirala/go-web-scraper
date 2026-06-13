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

func (apiCfg *apiConfig) FeedHandler(w http.ResponseWriter, r *http.Request, user database.User) {
	type parameters struct {
		Name string `json:"name"`
		Url  string `json:"url"`
	}
	decoder := json.NewDecoder(r.Body)

	param := parameters{}

	err := decoder.Decode(&param)
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	feed, err := apiCfg.DB.CreateFeed(r.Context(), database.CreateFeedParams{
		ID:        uuid.New(),
		Name:      param.Name,
		CreatedAt: time.Now().UTC(),
		UpdatedAt: time.Now().UTC(),
		Url:       param.Url,
		UserID:    user.ID,
	})

	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, 201, models.DbfeedToFeed(feed))
}

func (apiCfg *apiConfig) GetFeedHandler(w http.ResponseWriter, r *http.Request) {
	feeds, err := apiCfg.DB.Getfeeds(r.Context())
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, 200, models.DbfeedsToFeeds(feeds))
}

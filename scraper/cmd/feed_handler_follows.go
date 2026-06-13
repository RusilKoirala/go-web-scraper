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

func (apiCfg *apiConfig) GetFeedFollow(w http.ResponseWriter, r *http.Request, user database.User) {

	feeds, err := apiCfg.DB.GetFeedFollow(r.Context(), user.ID)
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, 200, models.DbfeedFollowsToFeedFollowsrange(feeds))

}

func (apiCfg apiConfig) DeleteFeedFollow(w http.ResponseWriter, r *http.Request, user database.User) {
	type parameters struct {
		ID uuid.UUID `json:"id"`
	}
	decoder := json.NewDecoder(r.Body)

	param := parameters{}

	err := decoder.Decode(&param)
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}

	err = apiCfg.DB.DeleteFeedFollow(r.Context(), database.DeleteFeedFollowParams{
		ID:     param.ID,
		UserID: user.ID,
	})

	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, 200, struct {
		Message string `json:"message"`
	}{
		Message: "Unfollowed",
	})

}

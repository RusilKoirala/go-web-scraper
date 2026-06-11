package main

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/rusilkoirala/go-web-scraper/internal/auth"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
	"github.com/rusilkoirala/go-web-scraper/scraper/models"
	"github.com/rusilkoirala/go-web-scraper/scraper/utils"
)

func (apiCfg *apiConfig) UserHandler(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		Name string `json:"name"`
	}
	decoder := json.NewDecoder(r.Body)

	param := parameters{}

	err := decoder.Decode(&param)
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	user, err := apiCfg.DB.Createuser(r.Context(), database.CreateuserParams{
		ID:        uuid.New(),
		Name:      param.Name,
		CreatedAt: time.Now().UTC(),
		UpdatedAt: time.Now().UTC(),
	})
	if err != nil {
		log.Println(err.Error())
		utils.RespondError(w, http.StatusInternalServerError, err)
		return
	}
	utils.RespondJSON(w, 200, models.Dbusertouser(user))
}

func (apiConfig *apiConfig) getUserHandler(w http.ResponseWriter, r *http.Request) {
	apiKey, err := auth.GetAPIKey(r)
	if err != nil {
		utils.RespondError(w, http.StatusBadRequest, err)
		return
	}
	iduser, err := apiConfig.DB.GetUserByAPIKey(r.Context(), apiKey)
	if err != nil {
		utils.RespondError(w, http.StatusBadRequest, err)
		return
	}
	utils.RespondJSON(w, 200, iduser)
}

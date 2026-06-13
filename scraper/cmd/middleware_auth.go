package main

import (
	"net/http"

	"github.com/rusilkoirala/go-web-scraper/internal/auth"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
	"github.com/rusilkoirala/go-web-scraper/scraper/utils"
)

type authedHandler func(http.ResponseWriter, *http.Request, database.User)

func (cfg *apiConfig) middlewareAuth(handler authedHandler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		apikey, err := auth.GetAPIKey(r)
		if err != nil {
			utils.RespondError(w, 403, err)
			return
		}
		user, err := cfg.DB.GetUserByAPIKey(r.Context(), apikey)
		if err != nil {
			utils.RespondError(w, 400, err)
			return
		}
		handler(w, r, user)
	}
}

package router

import (
	"net/http"
	"time"

	"github.com/rusilkoirala/go-web-scraper/scraper/utils"
)

type Health struct {
	Health string `json:"health"`
	Time   string `json:"time"`
}

func Handlehealth(w http.ResponseWriter, r *http.Request) {
	NowHealth := Health{
		Health: "OK",
		Time:   time.Now().Format(time.RFC3339),
	}
	utils.RespondJSON(w, 200, NowHealth)
}

package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/go-chi/chi/v5"
	"github.com/joho/godotenv"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
	"github.com/rusilkoirala/go-web-scraper/scraper/router"
	"github.com/rusilkoirala/go-web-scraper/scraper/utils"
)

type apiConfig struct {
	DB *database.Queries
}

func main() {
	fmt.Println("Go Web Scraper")

	// Loading env
	godotenv.Load()
	port := os.Getenv("PORT")
	if port == "" {
		log.Fatal("From .env PORT not found")
	}

	// Router Setup
	Router := chi.NewRouter()
	V1router := chi.NewRouter()

	// Routes
	Router.HandleFunc("GET /health", router.Handlehealth)

	V1router.HandleFunc("GET /hi", func(w http.ResponseWriter, r *http.Request) {
		utils.RespondJSON(w, 200, "Hi")
	})

	// Mounting Router
	Router.Mount("/api/v1", V1router)

	// Server Setup Using Chi
	srv := &http.Server{
		Handler: Router,
		Addr:    ":" + port,
	}

	log.Printf("Server is running on http://localhost:%s", port)
	// Listening
	err := srv.ListenAndServe()
	if err != nil {
		log.Fatal(err)
	}
}

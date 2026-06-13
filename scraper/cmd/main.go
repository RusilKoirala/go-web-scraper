package main

import (
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/go-chi/chi/v5"

	"github.com/joho/godotenv"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
	"github.com/rusilkoirala/go-web-scraper/scraper/router"
	"github.com/rusilkoirala/go-web-scraper/scraper/utils"

	_ "github.com/lib/pq"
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
	db := os.Getenv("DB_URL")
	if db == "" {
		log.Fatal("From .env DB not found")
	}

	conn, err := sql.Open("postgres", db)
	if err != nil {
		log.Fatal(err)
	}

	queries := database.New(conn)

	apicfg := apiConfig{
		DB: queries,
	}
	// Router Setup
	Router := chi.NewRouter()
	V1router := chi.NewRouter()

	// Routes
	Router.HandleFunc("GET /health", router.Handlehealth)

	V1router.HandleFunc("GET /hi", func(w http.ResponseWriter, r *http.Request) {
		utils.RespondJSON(w, 200, "Hi")
	})
	V1router.HandleFunc("POST /user", apicfg.UserHandler)
	V1router.HandleFunc("GET /user", apicfg.middlewareAuth(apicfg.getUserHandler))
	V1router.HandleFunc("POST /feed", apicfg.middlewareAuth(apicfg.FeedHandler))
	V1router.HandleFunc("GET /feed", apicfg.GetFeedHandler)

	V1router.HandleFunc("POST /feed_follows", apicfg.middlewareAuth(apicfg.CreateFeedFollowHandler))
	V1router.HandleFunc("GET /feed_follows", apicfg.middlewareAuth(apicfg.GetFeedFollow))
	V1router.HandleFunc("DELETE /feed_follows", apicfg.middlewareAuth(apicfg.DeleteFeedFollow))

	V1router.HandleFunc("GET /posts", apicfg.GetPostsHandler)

	// Mounting Router
	Router.Mount("/api/v1", V1router)

	// Server Setup Using Chi
	srv := &http.Server{
		Handler: Router,
		Addr:    ":" + port,
	}

	// Queue: buffer up to 1000 RSS items, 3 DB writer workers, 100ms between writes
	postQueue := NewPostQueue(1000)
	postQueue.StartWorkers(queries, 3, 100*time.Millisecond)

	// Start background scraper (10 concurrent feeds, every 60s)
	go StartScrapping(queries, postQueue, 10, 60*time.Second)

	log.Printf("Server is running on http://localhost:%s", port)
	// Listening
	err = srv.ListenAndServe()
	if err != nil {
		log.Fatal(err)
	}
}

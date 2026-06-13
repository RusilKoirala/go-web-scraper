package main

import (
	"context"
	"database/sql"
	"log"
	"time"

	"github.com/google/uuid"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
)

type PostJob struct {
	Item   RSSItem
	FeedID uuid.UUID
}

// PostQueue is a buffered channel - think of it like a pipe
// scrapers throw articles in one side, db workers pick them up from the other
type PostQueue struct {
	ch chan PostJob
}

func NewPostQueue(bufferSize int) *PostQueue {
	return &PostQueue{
		ch: make(chan PostJob, bufferSize),
	}
}

// Push is non-blocking - if queue is full we drop instead of freezing the scraper
func (q *PostQueue) Push(job PostJob) {
	select {
	case q.ch <- job:
	default:
		log.Printf("post queue full – dropping item: %s", job.Item.Link)
	}
}

func (q *PostQueue) StartWorkers(db *database.Queries, n int, writeDelay time.Duration) {
	for i := 0; i < n; i++ {
		go q.worker(db, writeDelay)
	}
	log.Printf("post queue: started %d DB writer worker(s), delay %s between writes", n, writeDelay)
}

func (q *PostQueue) worker(db *database.Queries, writeDelay time.Duration) {
	for job := range q.ch {
		savePost(db, job)
		if writeDelay > 0 {
			time.Sleep(writeDelay)
		}
	}
}

func savePost(db *database.Queries, job PostJob) {
	// Rss feeds use like 4 different date formats so we try each one until it parses
	pubDate := sql.NullTime{}
	if job.Item.PubDate != "" {
		for _, layout := range []string{
			time.RFC1123Z,
			time.RFC1123,
			"Mon, 02 Jan 2006 15:04:05 -0700",
			"2006-01-02T15:04:05Z07:00",
		} {
			if t, err := time.Parse(layout, job.Item.PubDate); err == nil {
				pubDate = sql.NullTime{Time: t, Valid: true}
				break
			}
		}
	}

	description := sql.NullString{}
	if job.Item.Description != "" {
		description = sql.NullString{String: job.Item.Description, Valid: true}
	}

	err := db.CreatePost(context.Background(), database.CreatePostParams{
		ID:          uuid.New(),
		CreatedAt:   time.Now().UTC(),
		UpdatedAt:   time.Now().UTC(),
		Title:       job.Item.Title,
		Url:         job.Item.Link,
		Description: description,
		PublishedAt: pubDate,
		FeedID:      job.FeedID,
	})
	if err != nil {
		log.Printf("error saving post %q: %v", job.Item.Link, err)
	}
}

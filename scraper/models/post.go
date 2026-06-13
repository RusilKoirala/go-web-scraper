package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/rusilkoirala/go-web-scraper/internal/database"
)

type Post struct {
	ID          uuid.UUID  `json:"id"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
	Title       string     `json:"title"`
	Url         string     `json:"url"`
	Description *string    `json:"description,omitempty"`
	PublishedAt *time.Time `json:"published_at,omitempty"`
	FeedID      uuid.UUID  `json:"feed_id"`
}

func DbPostToPost(p database.Post) Post {
	post := Post{
		ID:        p.ID,
		CreatedAt: p.CreatedAt,
		UpdatedAt: p.UpdatedAt,
		Title:     p.Title,
		Url:       p.Url,
		FeedID:    p.FeedID,
	}
	if p.Description.Valid {
		post.Description = &p.Description.String
	}
	if p.PublishedAt.Valid {
		post.PublishedAt = &p.PublishedAt.Time
	}
	return post
}

func DbPostsToPosts(dbPosts []database.Post) []Post {
	posts := make([]Post, len(dbPosts))
	for i, p := range dbPosts {
		posts[i] = DbPostToPost(p)
	}
	return posts
}

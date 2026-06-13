package main

import (
	"context"
	"log"
	"sync"
	"time"

	"github.com/rusilkoirala/go-web-scraper/internal/database"
)

func StartScrapping(db *database.Queries, queue *PostQueue, concurrency int, timeBetweenRequest time.Duration) {
	log.Printf("Scraping on %v goroutines every %s duration\n", concurrency, timeBetweenRequest)
	ticker := time.NewTicker(timeBetweenRequest)
	for ; ; <-ticker.C {
		feeds, err := db.GetNextFeedtoFetch(
			context.Background(),
			int32(concurrency),
		)
		if err != nil {
			log.Println("error fetching feeds:", err)
			continue
		}
		wg := &sync.WaitGroup{}
		for _, feed := range feeds {
			wg.Add(1)
			go scrapefeed(db, wg, queue, feed)
		}
		wg.Wait()
	}
}

func scrapefeed(db *database.Queries, wg *sync.WaitGroup, queue *PostQueue, feed database.Feed) {
	defer wg.Done()

	_, err := db.MarkFeedAsFetched(context.Background(), feed.ID)
	if err != nil {
		log.Println(err)
		return
	}

	rssFeed, err := UrlToFeed(feed.Url)
	if err != nil {
		log.Println(err)
		return
	}

	for _, item := range rssFeed.Channel.Items {
		queue.Push(PostJob{
			Item:   item,
			FeedID: feed.ID,
		})
	}

	log.Printf("feed %q: queued %d items", feed.Name, len(rssFeed.Channel.Items))
}

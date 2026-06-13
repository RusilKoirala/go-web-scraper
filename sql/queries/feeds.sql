-- name: CreateFeed :one

INSERT into feeds (id , created_at, updated_at, name , url, user_id)
VALUES($1,$2,$3,$4,$5,$6)
RETURNING *;

-- name: Getfeeds :many 

SELECT * from feeds;

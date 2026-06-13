export interface User {
  id: string
  created_at: string
  updated_at: string
  name: string
  api_key: string
}

export interface Feed {
  id: string
  created_at: string
  updated_at: string
  name: string
  url: string
  user_id: string
}

export interface FeedFollow {
  id: string
  created_at: string
  updated_at: string
  feed_id: string
  user_id: string
}

export interface Post {
  id: string
  created_at: string
  updated_at: string
  title: string
  url: string
  description?: string
  published_at?: string
  feed_id: string
}

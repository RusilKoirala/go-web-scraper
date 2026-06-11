package auth

import (
	"errors"
	"net/http"
	"strings"
)

// Get APIkey from the header of request

// so actually the api_key is like "ApiKey awdjawdnajdwnandnajwdnjad so we split it"
// the split gives us 2 elements in. array and we check it
// we check header tag "ApiKey"
// we return vals[1] which is our api key value
func GetAPIKey(r *http.Request) (string, error) {
	header := r.Header
	api_key := header.Get("Authorization")
	if api_key == "" {
		return "", errors.New("No authorization error")
	}

	vals := strings.Split(api_key, " ")
	if len(vals) != 2 {
		return "", errors.New("Malformed auth header")
	}

	if vals[0] != "ApiKey" {
		return "", errors.New("Malformed first part of auth header")
	}

	return vals[1], nil
}

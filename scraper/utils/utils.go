package utils

import (
	"encoding/json"
	"net/http"
)

func RespondJSON(w http.ResponseWriter, statusCode int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	dat, err := json.Marshal(payload)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		w.Write([]byte("Error Marshaling the payload"))
		return
	}
	w.WriteHeader(statusCode)
	w.Write(dat)
}

func RespondError(w http.ResponseWriter, statuscode int, err error) {
	w.Header().Set("Content-Type", "application/json")
	if err == nil {
		return
	}
	w.WriteHeader(statuscode)
	w.Write([]byte(err.Error()))
}

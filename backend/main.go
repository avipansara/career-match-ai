package main

import (
	"log"

	"github.com/career-match/backend/api"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	r := gin.Default()

	// CORS Setup
	r.Use(cors.Default())

	// Register routes
	api.SetupRoutes(r)

	log.Println("Starting server on port 8080...")
	if err := r.Run(":8080"); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}

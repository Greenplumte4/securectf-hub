package main

import (
	"securectf/config"
	"securectf/router"
)

func main() {
	config.InitDB()

	r := router.SetupRouter()
	r.Run(":8080")
}
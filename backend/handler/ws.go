package handler

import (
	"net/http"

	"securectf/ws"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var scoreboardUpgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

func ScoreboardWSHandler(c *gin.Context) {
	conn, err := scoreboardUpgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}

	ws.GlobalHub.AddClient(conn)

	for {
		_, _, err := conn.ReadMessage()
		if err != nil {
			break
		}
	}

	ws.GlobalHub.RemoveClient(conn)
	conn.Close()
}
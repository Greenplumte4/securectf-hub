package router

import (
	"securectf/handler"
	"securectf/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRouter() *gin.Engine {
	r := gin.Default()

	r.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "securectf running from local mac",
		})
	})

	r.POST("/register", handler.RegisterHandler)
	r.POST("/login", handler.LoginHandler)
	r.POST("/email/send-code", handler.SendEmailCode)

	r.GET("/challenges", handler.ListChallengesHandler)
	r.GET("/challenges/:id", handler.GetChallengeHandler)
	
	r.GET("/scoreboard", handler.ScoreboardHandler)
	r.GET("/ws/scoreboard", handler.ScoreboardWSHandler)
	r.GET("/contest", handler.GetContestHandler)

	adminGroup := r.Group("/admin")
	adminGroup.Use(middleware.JWTAuthMiddleware())
	adminGroup.Use(middleware.AdminMiddleware())
	{
		adminGroup.POST("/challenges", handler.CreateChallengeHandler)
		adminGroup.GET("/submissions", handler.ListSubmissionsHandler)
		adminGroup.POST("/contest", handler.CreateContestHandler)
		adminGroup.PUT("/challenges/:id", handler.UpdateChallengeHandler)
		adminGroup.GET("/challenges", handler.AdminListChallengesHandler)
		adminGroup.DELETE("/challenges/:id", handler.DeleteChallengeHandler)

		adminGroup.PUT("/challenges/:id/toggle", handler.ToggleChallengeVisibilityHandler)
	}

	authGroup := r.Group("/")
	authGroup.Use(middleware.JWTAuthMiddleware())
	{
		authGroup.GET("/me", handler.MeHandler)
		authGroup.POST("/submit", handler.SubmitFlagHandler)
	}

	return r
}
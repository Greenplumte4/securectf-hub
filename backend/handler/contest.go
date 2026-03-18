package handler

import (
	"net/http"
	"time"

	"securectf/config"
	"securectf/model"

	"github.com/gin-gonic/gin"
)

type CreateContestRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	StartTime   string `json:"start_time"`
	EndTime     string `json:"end_time"`
	RankVisible bool   `json:"rank_visible"`
}

func GetContestHandler(c *gin.Context) {
	var contest model.Contest

	err := config.DB.Order("id desc").First(&contest).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "contest not found",
		})
		return
	}

	now := time.Now()
	status := "draft"
	if now.Before(contest.StartTime) {
		status = "draft"
	} else if now.After(contest.EndTime) {
		status = "ended"
	} else {
		status = "running"
	}

	c.JSON(http.StatusOK, gin.H{
		"contest": gin.H{
			"id":           contest.ID,
			"title":        contest.Title,
			"description":  contest.Description,
			"start_time":   contest.StartTime.Format(time.RFC3339),
			"end_time":     contest.EndTime.Format(time.RFC3339),
			"rank_visible": contest.RankVisible,
			"status":       status,
			"created_at":   contest.CreatedAt.Format(time.RFC3339),
		},
	})
}

func CreateContestHandler(c *gin.Context) {
	var req CreateContestRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request",
		})
		return
	}

	if req.Title == "" || req.StartTime == "" || req.EndTime == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "title, start_time and end_time are required",
		})
		return
	}

	startTime, err := time.Parse(time.RFC3339, req.StartTime)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid start_time, use RFC3339 format",
		})
		return
	}

	endTime, err := time.Parse(time.RFC3339, req.EndTime)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid end_time, use RFC3339 format",
		})
		return
	}

	if !endTime.After(startTime) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "end_time must be after start_time",
		})
		return
	}

	var existingContest model.Contest
	err = config.DB.First(&existingContest).Error
	if err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "contest already exists in V1",
		})
	return
	}

	now := time.Now()
	status := "draft"
	if now.Before(startTime) {
		status = "draft"
	} else if now.After(endTime) {
		status = "ended"
	} else {
		status = "running"
	}

	contest := model.Contest{
		Title:       req.Title,
		Description: req.Description,
		StartTime:   startTime,
		EndTime:     endTime,
		RankVisible: req.RankVisible,
		Status:      status,
	}

	if err := config.DB.Create(&contest).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to create contest",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "contest created",
		"id":      contest.ID,
		"status":  contest.Status,
	})
}
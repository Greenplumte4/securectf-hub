package handler

import (
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"time"

	"securectf/config"
	"securectf/model"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"encoding/json"
	"securectf/ws"
)

type CreateChallengeRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Category    string `json:"category"`
	Hint        string `json:"hint"`
	Flag        string `json:"flag"`
	Score       int    `json:"score"`
}

func CreateChallengeHandler(c *gin.Context) {
	var req CreateChallengeRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request",
		})
		return
	}

	if req.Title == "" || req.Description == "" || req.Category == "" || req.Flag == "" || req.Score <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "title, description, category, flag and positive score are required",
		})
		return
	}

	flagHash := hashFlag(req.Flag)

	challenge := model.Challenge{
		Title:       req.Title,
		Description: req.Description,
		Category:    req.Category,
		Hint:        req.Hint,
		FlagHash:    flagHash,
		Score:       req.Score,
		IsVisible:   false,
	}

	if err := config.DB.Create(&challenge).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to create challenge",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "challenge created",
		"id":      challenge.ID,
	})
}

func ListChallengesHandler(c *gin.Context) {
	var challenges []model.Challenge

	if err := config.DB.
		Where("is_visible = ?", true).
		Order("id asc").
		Find(&challenges).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to fetch challenges",
		})
		return
	}

	type ChallengeResponse struct {
		ID          uint   `json:"id"`
		Title       string `json:"title"`
		Description string `json:"description"`
		Category    string `json:"category"`
		Hint        string `json:"hint"`
		Score       int    `json:"score"`
		SolveCount  int64  `json:"solve_count"`
	}

	result := make([]ChallengeResponse, 0, len(challenges))
	for _, ch := range challenges {

	var solveCount int64

	config.DB.Model(&model.Submission{}).
		Where("challenge_id = ? AND is_correct = ?", ch.ID, true).
		Count(&solveCount)

	result = append(result, ChallengeResponse{
		ID:          ch.ID,
		Title:       ch.Title,
		Description: ch.Description,
		Category:    ch.Category,
		Hint:        ch.Hint,
		Score:       ch.Score,
		SolveCount:  solveCount,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"challenges": result,
	})
}

func AdminListChallengesHandler(c *gin.Context) {
	var challenges []model.Challenge

	if err := config.DB.Order("id asc").Find(&challenges).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to fetch challenges",
		})
		return
	}

	type ChallengeAdminResponse struct {
		ID          uint   `json:"id"`
		Title       string `json:"title"`
		Description string `json:"description"`
		Category    string `json:"category"`
		Hint        string `json:"hint"`
		Score       int    `json:"score"`
		IsVisible   bool   `json:"is_visible"`
	}

	result := make([]ChallengeAdminResponse, 0, len(challenges))
	for _, ch := range challenges {
		result = append(result, ChallengeAdminResponse{
			ID:          ch.ID,
			Title:       ch.Title,
			Description: ch.Description,
			Category:    ch.Category,
			Hint:        ch.Hint,
			Score:       ch.Score,
			IsVisible:   ch.IsVisible,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"challenges": result,
	})
}

func GetChallengeHandler(c *gin.Context) {
	id := c.Param("id")

	var challenge model.Challenge
	if err := config.DB.First(&challenge, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "challenge not found",
		})
		return
	}

	type ChallengeDetailResponse struct {
		ID          uint   `json:"id"`
		Title       string `json:"title"`
		Description string `json:"description"`
		Category    string `json:"category"`
		Hint        string `json:"hint"`
		Score       int    `json:"score"`
		CreatedAt   string `json:"created_at"`
	}

	c.JSON(http.StatusOK, gin.H{
		"challenge": ChallengeDetailResponse{
			ID:          challenge.ID,
			Title:       challenge.Title,
			Description: challenge.Description,
			Category:    challenge.Category,
			Hint:        challenge.Hint,
			Score:       challenge.Score,
			CreatedAt:   challenge.CreatedAt.Format(time.RFC3339),
		},
	})
}

func SubmitFlagHandler(c *gin.Context) {
	userIDValue, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "user not found in token",
		})
		return
	}

	userIDFloat, ok := userIDValue.(float64)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "invalid user_id type",
		})
		return
	}

	userID := uint(userIDFloat)

	var req struct {
		ChallengeID uint   `json:"challenge_id"`
		Flag        string `json:"flag"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request",
		})
		return
	}

	if req.ChallengeID == 0 || req.Flag == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "challenge_id and flag are required",
		})
		return
	}

	// 1. 检查比赛状态（V1 单比赛模式）
	var contest model.Contest
	if err := config.DB.First(&contest).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "contest not configured",
		})
		return
	}

	now := time.Now()

	if now.Before(contest.StartTime) {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "contest has not started",
		})
		return
	}

	if now.After(contest.EndTime) {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "contest has ended",
		})
		return
	}

	// 2. 提交限流：10 秒内最多 5 次
	var recentCount int64
	windowStart := now.Add(-10 * time.Second)

	if err := config.DB.Model(&model.Submission{}).
		Where("user_id = ? AND created_at >= ?", userID, windowStart).
		Count(&recentCount).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to check rate limit",
		})
		return
	}

	if recentCount >= 5 {
		c.JSON(http.StatusTooManyRequests, gin.H{
			"error": "too many submissions, please try again later",
		})
		return
	}

	// 3. 读取题目
	var challenge model.Challenge
	if err := config.DB.First(&challenge, req.ChallengeID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "challenge not found",
		})
		return
	}

	// 4. 检查是否已经解过题
	var solvedSubmission model.Submission
	err := config.DB.
		Where("user_id = ? AND challenge_id = ? AND is_correct = ?", userID, req.ChallengeID, true).
		First(&solvedSubmission).Error

	if err == nil {

		c.JSON(http.StatusOK, gin.H{
			"correct": true,
			"message": "already solved",
		})
		return
	}

	if err != nil && err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to check existing submission",
		})
		return
	}

	// 5. 校验 flag
	flagHash := hashFlag(req.Flag)
	isCorrect := flagHash == challenge.FlagHash

	// 6. 记录本次提交
	submission := model.Submission{
		UserID:      userID,
		ChallengeID: req.ChallengeID,
		IsCorrect:   isCorrect,
	}

	if err := config.DB.Create(&submission).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to record submission",
		})
		return
	}

	// 7. 正确则加分
	if isCorrect {
		var user model.User
		if err := config.DB.First(&user, userID).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "user not found",
			})
			return
		}

		user.Score += challenge.Score
		if err := config.DB.Save(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "failed to update user score",
			})
			return
		}

		go BroadcastScoreboard()

		c.JSON(http.StatusOK, gin.H{
			"correct": true,
			"score":   challenge.Score,
			"message": "correct flag",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"correct": false,
		"message": "wrong flag",
	})
}

func ScoreboardHandler(c *gin.Context) {
	var contest model.Contest
	if err := config.DB.First(&contest).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "contest not configured",
		})
		return
	}

	if !contest.RankVisible {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "scoreboard is hidden",
		})
		return
	}

	var users []model.User
	if err := config.DB.Order("score desc, id asc").Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to fetch scoreboard",
		})
		return
	}

	type ScoreboardItem struct {
		Rank     int    `json:"rank"`
		Username string `json:"username"`
		Score    int    `json:"score"`
	}

	result := make([]ScoreboardItem, 0, len(users))
	for i, user := range users {
		result = append(result, ScoreboardItem{
			Rank:     i + 1,
			Username: user.Username,
			Score:    user.Score,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"scoreboard": result,
	})
}

func ListSubmissionsHandler(c *gin.Context) {
	var submissions []model.Submission

	if err := config.DB.Order("created_at desc").Find(&submissions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to fetch submissions",
		})
		return
	}

	type SubmissionResponse struct {
		ID          uint      `json:"id"`
		UserID      uint      `json:"user_id"`
		ChallengeID uint      `json:"challenge_id"`
		IsCorrect   bool      `json:"is_correct"`
		CreatedAt   time.Time `json:"created_at"`
	}

	result := make([]SubmissionResponse, 0, len(submissions))
	for _, s := range submissions {
		result = append(result, SubmissionResponse{
			ID:          s.ID,
			UserID:      s.UserID,
			ChallengeID: s.ChallengeID,
			IsCorrect:   s.IsCorrect,
			CreatedAt:   s.CreatedAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"submissions": result,
	})
}

func hashFlag(flag string) string {
	hash := sha256.Sum256([]byte(flag))
	return hex.EncodeToString(hash[:])
}


type UpdateChallengeRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Category    string `json:"category"`
	Hint        string `json:"hint"`
	Flag        string `json:"flag"`
	Score       int    `json:"score"`
}

func UpdateChallengeHandler(c *gin.Context) {
	id := c.Param("id")

	var challenge model.Challenge
	if err := config.DB.First(&challenge, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "challenge not found",
		})
		return
	}

	var req UpdateChallengeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request",
		})
		return
	}

	if req.Title != "" {
		challenge.Title = req.Title
	}
	if req.Description != "" {
		challenge.Description = req.Description
	}
	if req.Category != "" {
		challenge.Category = req.Category
	}
	if req.Hint != "" {
		challenge.Hint = req.Hint
	}
	if req.Flag != "" {
		challenge.FlagHash = hashFlag(req.Flag)
	}
	if req.Score > 0 {
		challenge.Score = req.Score
	}

	if err := config.DB.Save(&challenge).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to update challenge",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "challenge updated",
		"id":      challenge.ID,
	})
}

func DeleteChallengeHandler(c *gin.Context) {
	id := c.Param("id")

	var challenge model.Challenge
	if err := config.DB.First(&challenge, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "challenge not found",
		})
		return
	}

	if err := config.DB.Delete(&challenge).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to delete challenge",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "challenge deleted",
	})
}

func ToggleChallengeVisibilityHandler(c *gin.Context) {
	id := c.Param("id")

	var challenge model.Challenge
	if err := config.DB.First(&challenge, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "challenge not found",
		})
		return
	}

	challenge.IsVisible = !challenge.IsVisible

	if err := config.DB.Save(&challenge).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to update visibility",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"id":         challenge.ID,
		"is_visible": challenge.IsVisible,
	})
}

func BroadcastScoreboard() {
	var users []model.User

	if err := config.DB.Order("score desc, id asc").Find(&users).Error; err != nil {
		return
	}

	type ScoreboardItem struct {
		Rank     int    `json:"rank"`
		Username string `json:"username"`
		Score    int    `json:"score"`
	}

	result := make([]ScoreboardItem, 0, len(users))
	for i, user := range users {
		result = append(result, ScoreboardItem{
			Rank:     i + 1,
			Username: user.Username,
			Score:    user.Score,
		})
	}

	payload := gin.H{
		"scoreboard": result,
	}

	data, err := json.Marshal(payload)
	if err != nil {
		return
	}

	ws.GlobalHub.Broadcast(data)
}

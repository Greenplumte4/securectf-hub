package handler

import (
	"fmt"
	"math/rand"
	"net/http"
	"time"

	"securectf/config"
	"securectf/model"

	"github.com/gin-gonic/gin"
)

type SendCodeRequest struct {
	Email string `json:"email"`
}

func SendEmailCode(c *gin.Context) {
	var req SendCodeRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request",
		})
		return
	}

	if req.Email == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "email is required",
		})
		return
	}

	// 查询该邮箱最近一次发送记录
	var lastCode model.EmailCode
	err := config.DB.
		Where("email = ?", req.Email).
		Order("created_at desc").
		First(&lastCode).Error

	if err == nil {
		if time.Since(lastCode.CreatedAt) < 60*time.Second {
			c.JSON(http.StatusTooManyRequests, gin.H{
				"error": "please wait 60 seconds before requesting another code",
			})
			return
		}
	}

	code := generateCode()

	emailCode := model.EmailCode{
		Email:    req.Email,
		Code:     code,
		ExpireAt: time.Now().Add(10 * time.Minute),
		Used:     false,
	}

	if err := config.DB.Create(&emailCode).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "failed to save code",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "code generated",
		"code":    code,
	})
}

func generateCode() string {
	rand.Seed(time.Now().UnixNano())
	return fmt.Sprintf("%06d", rand.Intn(1000000))
}
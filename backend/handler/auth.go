package handler

import (
	"net/http"
	"time"

	"securectf/config"
	"securectf/model"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

var JwtSecret = []byte("securectf-secret-key")

type RegisterRequest struct {
    Email    string `json:"email"`
    Code     string `json:"code"`
    Username string `json:"username"`
    Password string `json:"password"`
}

type LoginRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

func RegisterHandler(c *gin.Context) {
	var req RegisterRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request",
		})
		return
	}

	if req.Email == "" || req.Code == "" || req.Username == "" || req.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "email, code, username and password are required",
		})
		return
	}

	// 查验证码
	var emailCode model.EmailCode
	err := config.DB.
		Where("email = ? AND code = ?", req.Email, req.Code).
		Order("created_at desc").
		First(&emailCode).Error

	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid code",
		})
		return
	}

	// 检查验证码是否过期
	if time.Now().After(emailCode.ExpireAt) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "code expired",
		})
		return
	}

	// 检查验证码是否已使用
	if emailCode.Used {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "code already used",
		})
		return
	}

	// 检查用户名是否存在
	var existingUser model.User
	if err := config.DB.Where("username = ?", req.Username).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "username already exists",
		})
		return
	}

	// 加密密码
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "password hash failed",
		})
		return
	}

	// 创建用户
	user := model.User{
		Username:     req.Username,
		PasswordHash: string(hashedPassword),
		Role:         "user",
		Score:        0,
	}

	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "user create failed",
		})
		return
	}

	// 标记验证码已使用
	emailCode.Used = true
	config.DB.Save(&emailCode)

	c.JSON(http.StatusOK, gin.H{
		"message": "user created",
		"user": gin.H{
			"id":       user.ID,
			"username": user.Username,
			"role":     user.Role,
			"score":    user.Score,
		},
	})
}

func LoginHandler(c *gin.Context) {
	var req LoginRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid request body",
		})
		return
	}

	var user model.User
	err := config.DB.Where("username = ?", req.Username).First(&user).Error
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "invalid username or password",
		})
		return
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "invalid username or password",
		})
		return
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id":  user.ID,
		"username": user.Username,
		"role":     user.Role,
		"exp":      time.Now().Add(time.Hour * 24).Unix(),
	})

	tokenString, err := token.SignedString(JwtSecret)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "token generate failed",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": tokenString,
	})
}

func MeHandler(c *gin.Context) {
	userID, _ := c.Get("user_id")
	username, _ := c.Get("username")
	role, _ := c.Get("role")

	c.JSON(http.StatusOK, gin.H{
		"user_id":  userID,
		"username": username,
		"role":     role,
	})
}
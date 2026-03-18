package model

import "time"

type Submission struct {
	ID          uint      `gorm:"primaryKey"`
	UserID      uint      `gorm:"not null;index"`
	ChallengeID uint      `gorm:"not null;index"`
	IsCorrect   bool      `gorm:"not null;index"`
	CreatedAt   time.Time `gorm:"index"`
}
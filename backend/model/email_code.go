package model

import "time"

type EmailCode struct {
	ID        uint      `gorm:"primaryKey"`
	Email     string    `gorm:"size:100;not null"`
	Code      string    `gorm:"size:10;not null"`
	ExpireAt  time.Time `gorm:"not null"`
	Used      bool      `gorm:"default:false"`
	CreatedAt time.Time
}
package model

import "time"

type Challenge struct {
	ID          uint      `gorm:"primaryKey"`
	Title       string    `gorm:"size:100;not null"`
	Description string    `gorm:"type:text;not null"`
	Category    string    `gorm:"size:50;not null"`
	Hint        string    `gorm:"type:text"`
	FlagHash    string    `gorm:"size:255;not null"`
	Score       int       `gorm:"not null;default:100"`
	IsVisible   bool      `gorm:"default:false"`
	CreatedAt   time.Time
}
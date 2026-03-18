package model

import "time"

type Contest struct {
	ID          uint      `gorm:"primaryKey"`
	Title       string    `gorm:"size:100;not null"`
	Description string    `gorm:"type:text"`
	StartTime   time.Time `gorm:"not null"`
	EndTime     time.Time `gorm:"not null"`
	RankVisible bool      `gorm:"default:true"`
	Status      string    `gorm:"size:20;default:'draft'"`
	CreatedAt   time.Time
}
package config

import (
	"log"

	"securectf/model"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	dsn := "root:root@tcp(mysql:3306)/securectf?charset=utf8mb4&parseTime=True&loc=Local"

	var err error
	DB, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("connect db failed: %v", err)
	}

	if err := DB.AutoMigrate(
		&model.User{},
		&model.EmailCode{},
		&model.Challenge{},
		&model.Submission{},
		&model.Contest{},
		); err != nil {
			log.Fatalf("auto migrate failed: %v", err)
		}

	log.Println("database connected and migrated")
}
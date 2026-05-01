package models

import (
	"time"

	"gorm.io/gorm"
)

// User 用户模型
type User struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	Username  string         `json:"username" gorm:"uniqueIndex;not null"`
	Email     string         `json:"email" gorm:"uniqueIndex;not null"`
	Password  string         `json:"-" gorm:"not null"`
	Avatar    string         `json:"avatar"`
	Bio       string         `json:"bio"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`

	Topics   []Topic   `json:"-"`
	Posts    []Post    `json:"-"`
	Comments []Comment `json:"-"`
}

// Topic 话题模型
type Topic struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	Name        string         `json:"name" gorm:"not null"`
	Description string         `json:"description"`
	UserID      uint           `json:"user_id"`
	User        User           `json:"user,omitempty"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	Posts []Post `json:"posts,omitempty"`
}

// Post 帖子模型
type Post struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	Title     string         `json:"title" gorm:"not null"`
	Content   string         `json:"content" gorm:"type:text;not null"`
	TopicID   uint           `json:"topic_id"`
	Topic     Topic          `json:"topic,omitempty"`
	UserID    uint           `json:"user_id"`
	User      User           `json:"user,omitempty"`
	ViewCount int            `json:"view_count" gorm:"default:0"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`

	Comments []Comment `json:"comments,omitempty"`
}

// Comment 评论模型
type Comment struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	Content   string         `json:"content" gorm:"type:text;not null"`
	PostID    uint           `json:"post_id"`
	Post      Post           `json:"-"`
	UserID    uint           `json:"user_id"`
	User      User           `json:"user,omitempty"`
	ParentID  *uint          `json:"parent_id"` // 父评论ID，用于二级评论
	Parent    *Comment       `json:"-"`
	Replies   []Comment      `json:"replies,omitempty" gorm:"foreignKey:ParentID"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`
}

// Avatar 系统头像模型
type Avatar struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	URL       string    `json:"url" gorm:"not null"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

// Migrate 自动迁移数据库表
func Migrate(db *gorm.DB) {
	db.AutoMigrate(&User{}, &Topic{}, &Post{}, &Comment{}, &Avatar{})
}

// InitDefaultAvatars 初始化默认头像
func InitDefaultAvatars(db *gorm.DB) {
	var count int64
	db.Model(&Avatar{}).Count(&count)
	if count > 0 {
		return
	}

	// 使用 UI Avatars 作为默认头像（更稳定的服务）
	avatars := []Avatar{
		{URL: "https://ui-avatars.com/api/?name=Felix&background=ef4444&color=fff&size=128", Name: "Felix"},
		{URL: "https://ui-avatars.com/api/?name=Aneka&background=f97316&color=fff&size=128", Name: "Aneka"},
		{URL: "https://ui-avatars.com/api/?name=Zack&background=f59e0b&color=fff&size=128", Name: "Zack"},
		{URL: "https://ui-avatars.com/api/?name=Bella&background=10b981&color=fff&size=128", Name: "Bella"},
		{URL: "https://ui-avatars.com/api/?name=Leo&background=06b6d4&color=fff&size=128", Name: "Leo"},
		{URL: "https://ui-avatars.com/api/?name=Molly&background=3b82f6&color=fff&size=128", Name: "Molly"},
		{URL: "https://ui-avatars.com/api/?name=Jack&background=6366f1&color=fff&size=128", Name: "Jack"},
		{URL: "https://ui-avatars.com/api/?name=Luna&background=8b5cf6&color=fff&size=128", Name: "Luna"},
	}

	for _, avatar := range avatars {
		db.Create(&avatar)
	}
}

package handlers

import (
	"net/http"
	"strconv"
	"wte-server/config"
	"wte-server/models"

	"github.com/gin-gonic/gin"
)

// Search 全局搜索
func Search(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusOK, gin.H{
			"topics": []models.Topic{},
			"posts":  []models.Post{},
		})
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	offset := (page - 1) * pageSize

	// 搜索话题
	var topics []models.Topic
	config.DB.Preload("User").
		Where("name LIKE ? OR description LIKE ?", "%"+query+"%", "%"+query+"%").
		Limit(pageSize).
		Offset(offset).
		Find(&topics)

	// 搜索帖子
	var posts []models.Post
	config.DB.Preload("User").Preload("Topic").
		Where("title LIKE ? OR content LIKE ?", "%"+query+"%", "%"+query+"%").
		Limit(pageSize).
		Offset(offset).
		Find(&posts)

	c.JSON(http.StatusOK, gin.H{
		"topics": topics,
		"posts":  posts,
	})
}

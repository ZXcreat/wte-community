package handlers

import (
	"net/http"
	"sort"
	"strconv"
	"wte-server/config"
	"wte-server/models"

	"github.com/gin-gonic/gin"
)

// CreateTopicRequest 创建话题请求
type CreateTopicRequest struct {
	Name        string `json:"name" binding:"required,min=1,max=50"`
	Description string `json:"description"`
}

// CreateTopic 创建话题
func CreateTopic(c *gin.Context) {
	userID, _ := c.Get("userID")

	var req CreateTopicRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	topic := models.Topic{
		Name:        req.Name,
		Description: req.Description,
		UserID:      userID.(uint),
	}

	if result := config.DB.Create(&topic); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create topic"})
		return
	}

	// 加载用户信息
	config.DB.Preload("User").First(&topic, topic.ID)

	c.JSON(http.StatusCreated, gin.H{
		"message": "Topic created successfully",
		"topic":   topic,
	})
}

// TopicScore 话题热度结构体
type TopicScore struct {
	Topic models.Topic
	Score float64
}

// GetTopics 获取话题列表
func GetTopics(c *gin.Context) {
	var topics []models.Topic

	// 支持分页
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	offset := (page - 1) * pageSize

	// 获取排序方式（hot 或 latest）
	sortBy := c.DefaultQuery("sort", "latest")

	// 获取话题列表（排除已删除的）
	result := config.DB.Preload("User").
		Where("deleted_at IS NULL").
		Find(&topics)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch topics"})
		return
	}

	// 计算每个话题的热度分数
	var topicScores []TopicScore
	for _, topic := range topics {
		// 获取该话题下的所有帖子
		var posts []models.Post
		config.DB.Where("topic_id = ? AND deleted_at IS NULL", topic.ID).Find(&posts)

		// 计算总评论数和总浏览量
		var totalComments int64
		var totalViews int64
		for _, post := range posts {
			var commentCount int64
			config.DB.Model(&models.Comment{}).Where("post_id = ? AND deleted_at IS NULL", post.ID).Count(&commentCount)
			totalComments += commentCount
			totalViews += int64(post.ViewCount)
		}

		// 热度算法：评论权重(3) > 浏览权重(1)
		// 评论数 * 3 + 浏览量 * 1
		score := float64(totalComments)*3 + float64(totalViews)*1

		topicScores = append(topicScores, TopicScore{
			Topic: topic,
			Score: score,
		})
	}

	// 根据排序方式进行排序
	if sortBy == "hot" {
		// 按热度降序
		sort.Slice(topicScores, func(i, j int) bool {
			return topicScores[i].Score > topicScores[j].Score
		})
	} else {
		// 按创建时间降序（最新）
		sort.Slice(topicScores, func(i, j int) bool {
			return topicScores[i].Topic.CreatedAt.After(topicScores[j].Topic.CreatedAt)
		})
	}

	// 分页处理
	total := len(topicScores)
	start := offset
	end := offset + pageSize
	if start > total {
		start = total
	}
	if end > total {
		end = total
	}
	pagedTopicScores := topicScores[start:end]

	// 构建返回数据
	var topicsWithCount []gin.H
	for _, ts := range pagedTopicScores {
		// 获取帖子数量
		var postCount int64
		config.DB.Model(&models.Post{}).Where("topic_id = ? AND deleted_at IS NULL", ts.Topic.ID).Count(&postCount)

		topicsWithCount = append(topicsWithCount, gin.H{
			"id":          ts.Topic.ID,
			"name":        ts.Topic.Name,
			"description": ts.Topic.Description,
			"user":        ts.Topic.User,
			"post_count":  postCount,
			"created_at":  ts.Topic.CreatedAt,
			"score":       ts.Score,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"topics": topicsWithCount,
		"total":  total,
		"page":   page,
	})
}

// GetTopicDetail 获取话题详情
func GetTopicDetail(c *gin.Context) {
	id := c.Param("id")

	var topic models.Topic
	if result := config.DB.Preload("User").Where("deleted_at IS NULL").First(&topic, id); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Topic not found"})
		return
	}

	// 获取帖子数量（排除已删除的）
	var postCount int64
	config.DB.Model(&models.Post{}).Where("topic_id = ? AND deleted_at IS NULL", topic.ID).Count(&postCount)

	c.JSON(http.StatusOK, gin.H{
		"id":          topic.ID,
		"name":        topic.Name,
		"description": topic.Description,
		"user":        topic.User,
		"post_count":  postCount,
		"created_at":  topic.CreatedAt,
	})
}

// DeleteTopicRequest 删除话题请求
type DeleteTopicRequest struct {
	ID uint `json:"id" binding:"required"`
}

// DeleteTopic 删除话题（软删除）
func DeleteTopic(c *gin.Context) {
	userID, _ := c.Get("userID")
	id := c.Param("id")

	// 转换 ID
	topicID, err := strconv.ParseUint(id, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid topic ID"})
		return
	}

	var topic models.Topic
	if result := config.DB.Where("deleted_at IS NULL").First(&topic, topicID); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Topic not found"})
		return
	}

	// 检查是否是作者
	if topic.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own topics"})
		return
	}

	// 软删除话题（GORM 会自动处理 DeletedAt 字段）
	if result := config.DB.Delete(&topic); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete topic"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Topic deleted successfully"})
}

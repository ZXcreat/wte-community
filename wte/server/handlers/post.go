package handlers

import (
	"net/http"
	"strconv"
	"wte-server/config"
	"wte-server/models"

	"github.com/gin-gonic/gin"
)

// CreatePostRequest 创建帖子请求
type CreatePostRequest struct {
	Title   string `json:"title" binding:"required,min=1,max=200"`
	Content string `json:"content" binding:"required"`
}

// CreatePost 创建帖子
func CreatePost(c *gin.Context) {
	userID, _ := c.Get("userID")
	topicID := c.Param("id")

	// 检查话题是否存在
	var topic models.Topic
	if result := config.DB.First(&topic, topicID); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Topic not found"})
		return
	}

	var req CreatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tid, _ := strconv.ParseUint(topicID, 10, 32)
	post := models.Post{
		Title:   req.Title,
		Content: req.Content,
		TopicID: uint(tid),
		UserID:  userID.(uint),
	}

	if result := config.DB.Create(&post); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create post"})
		return
	}

	// 加载用户信息
	config.DB.Preload("User").Preload("Topic").First(&post, post.ID)

	c.JSON(http.StatusCreated, gin.H{
		"message": "Post created successfully",
		"post":    post,
	})
}

// GetPostsByTopic 获取话题下的帖子列表
func GetPostsByTopic(c *gin.Context) {
	topicID := c.Param("id")

	// 检查话题是否存在（排除已删除的）
	var topic models.Topic
	if result := config.DB.Where("deleted_at IS NULL").First(&topic, topicID); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Topic not found"})
		return
	}

	// 支持分页
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	offset := (page - 1) * pageSize

	var posts []models.Post
	result := config.DB.Preload("User").
		Where("topic_id = ? AND deleted_at IS NULL", topicID).
		Order("created_at DESC").
		Limit(pageSize).
		Offset(offset).
		Find(&posts)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch posts"})
		return
	}

	// 获取每个帖子的评论数量（排除已删除的）
	var postsWithCount []gin.H
	for _, post := range posts {
		var commentCount int64
		config.DB.Model(&models.Comment{}).Where("post_id = ? AND deleted_at IS NULL", post.ID).Count(&commentCount)

		postsWithCount = append(postsWithCount, gin.H{
			"id":            post.ID,
			"title":         post.Title,
			"content":       post.Content,
			"user":          post.User,
			"view_count":    post.ViewCount,
			"comment_count": commentCount,
			"created_at":    post.CreatedAt,
		})
	}

	// 获取总数（排除已删除的）
	var total int64
	config.DB.Model(&models.Post{}).Where("topic_id = ? AND deleted_at IS NULL", topicID).Count(&total)

	c.JSON(http.StatusOK, gin.H{
		"posts": postsWithCount,
		"total": total,
		"page":  page,
	})
}

// GetPostDetail 获取帖子详情
func GetPostDetail(c *gin.Context) {
	id := c.Param("id")

	var post models.Post
	if result := config.DB.Preload("User").Preload("Topic").Where("deleted_at IS NULL").First(&post, id); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	// 如果没有noview参数，则增加浏览次数
	if c.Query("noview") != "1" {
		config.DB.Model(&post).UpdateColumn("view_count", post.ViewCount+1)
		post.ViewCount++
	}

	// 获取评论数量（排除已删除的）
	var commentCount int64
	config.DB.Model(&models.Comment{}).Where("post_id = ? AND deleted_at IS NULL", post.ID).Count(&commentCount)

	c.JSON(http.StatusOK, gin.H{
		"id":            post.ID,
		"title":         post.Title,
		"content":       post.Content,
		"user":          post.User,
		"topic":         post.Topic,
		"view_count":    post.ViewCount,
		"comment_count": commentCount,
		"created_at":    post.CreatedAt,
	})
}

// UpdatePostRequest 更新帖子请求
type UpdatePostRequest struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

// UpdatePost 更新帖子
func UpdatePost(c *gin.Context) {
	userID, _ := c.Get("userID")
	id := c.Param("id")

	var post models.Post
	if result := config.DB.Where("deleted_at IS NULL").First(&post, id); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	// 检查是否是作者
	if post.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only update your own posts"})
		return
	}

	var req UpdatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Title != "" {
		post.Title = req.Title
	}
	if req.Content != "" {
		post.Content = req.Content
	}

	if result := config.DB.Save(&post); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update post"})
		return
	}

	config.DB.Preload("User").Preload("Topic").First(&post, post.ID)

	c.JSON(http.StatusOK, gin.H{
		"message": "Post updated successfully",
		"post":    post,
	})
}

// DeletePost 删除帖子（软删除）
func DeletePost(c *gin.Context) {
	userID, _ := c.Get("userID")
	id := c.Param("id")

	var post models.Post
	if result := config.DB.Where("deleted_at IS NULL").First(&post, id); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	// 检查是否是作者
	if post.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own posts"})
		return
	}

	// 软删除相关评论（GORM 会自动处理 DeletedAt 字段）
	config.DB.Where("post_id = ?", id).Delete(&models.Comment{})

	// 软删除帖子（GORM 会自动处理 DeletedAt 字段）
	if result := config.DB.Delete(&post); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete post"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Post deleted successfully"})
}

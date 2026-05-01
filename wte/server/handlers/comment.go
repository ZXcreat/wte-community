package handlers

import (
	"net/http"
	"strconv"
	"wte-server/config"
	"wte-server/models"

	"github.com/gin-gonic/gin"
)

// CreateCommentRequest 创建评论请求
type CreateCommentRequest struct {
	Content  string `json:"content" binding:"required"`
	ParentID *uint  `json:"parent_id"`
}

// CreateComment 创建评论
func CreateComment(c *gin.Context) {
	userID, _ := c.Get("userID")
	postID := c.Param("id")

	// 检查帖子是否存在（排除已删除的）
	var post models.Post
	if result := config.DB.Where("deleted_at IS NULL").First(&post, postID); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	var req CreateCommentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 如果指定了父评论，检查是否存在（排除已删除的）
	if req.ParentID != nil {
		var parentComment models.Comment
		if result := config.DB.Where("deleted_at IS NULL").First(&parentComment, *req.ParentID); result.Error != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Parent comment not found"})
			return
		}
		// 检查父评论是否属于当前帖子
		if parentComment.PostID != post.ID {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Parent comment does not belong to this post"})
			return
		}
	}

	pid, _ := strconv.ParseUint(postID, 10, 32)
	comment := models.Comment{
		Content:  req.Content,
		PostID:   uint(pid),
		UserID:   userID.(uint),
		ParentID: req.ParentID,
	}

	if result := config.DB.Create(&comment); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create comment"})
		return
	}

	// 加载用户信息
	config.DB.Preload("User").First(&comment, comment.ID)

	c.JSON(http.StatusCreated, gin.H{
		"message": "Comment created successfully",
		"comment": comment,
	})
}

// GetComments 获取帖子的评论列表
func GetComments(c *gin.Context) {
	postID := c.Param("id")

	// 检查帖子是否存在（排除已删除的）
	var post models.Post
	if result := config.DB.Where("deleted_at IS NULL").First(&post, postID); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	// 获取一级评论（排除已删除的）
	var comments []models.Comment
	result := config.DB.Preload("User").
		Preload("Replies.User").
		Where("post_id = ? AND parent_id IS NULL AND deleted_at IS NULL", postID).
		Order("created_at DESC").
		Find(&comments)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch comments"})
		return
	}

	// 获取评论总数（排除已删除的）
	var total int64
	config.DB.Model(&models.Comment{}).Where("post_id = ? AND deleted_at IS NULL", postID).Count(&total)

	c.JSON(http.StatusOK, gin.H{
		"comments": comments,
		"total":    total,
	})
}

// DeleteComment 删除评论（软删除）
func DeleteComment(c *gin.Context) {
	userID, _ := c.Get("userID")
	id := c.Param("id")

	var comment models.Comment
	if result := config.DB.Where("deleted_at IS NULL").First(&comment, id); result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Comment not found"})
		return
	}

	// 检查是否是作者
	if comment.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own comments"})
		return
	}

	// 软删除子评论（GORM 会自动处理 DeletedAt 字段）
	config.DB.Where("parent_id = ?", id).Delete(&models.Comment{})

	// 软删除评论（GORM 会自动处理 DeletedAt 字段）
	if result := config.DB.Delete(&comment); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete comment"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Comment deleted successfully"})
}

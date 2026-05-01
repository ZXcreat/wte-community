package main

import (
	"wte-server/config"
	"wte-server/handlers"
	"wte-server/middleware"
	"wte-server/models"
	"wte-server/seed"

	"github.com/gin-gonic/gin"
)

func main() {
	
	// 初始化数据库
	config.InitDB()

	// 自动迁移
	models.Migrate(config.DB)

	// 初始化默认头像
	models.InitDefaultAvatars(config.DB)

	// 初始化测试数据
	seed.InitTestData()

	// 创建路由
	r := gin.Default()

	// 公开路由
	api := r.Group("/api")
	{
		// 用户相关
		api.POST("/register", handlers.Register)
		api.POST("/login", handlers.Login)
		api.GET("/avatar/list", handlers.GetAvatarList)

		// 话题相关（公开浏览）
		api.GET("/topics", handlers.GetTopics)
		api.GET("/topics/:id", handlers.GetTopicDetail)

		// 帖子相关（公开浏览）
		api.GET("/topics/:id/posts", handlers.GetPostsByTopic)
		api.GET("/posts/:id", handlers.GetPostDetail)
		api.GET("/posts/:id/comments", handlers.GetComments)

		// 搜索
		api.GET("/search", handlers.Search)
	}

	// 需要认证的路由
	auth := api.Group("/")
	auth.Use(middleware.JWTAuth())
	{
		// 用户相关
		auth.GET("/user/info", handlers.GetUserInfo)
		auth.PUT("/user/profile", handlers.UpdateProfile)
		auth.PUT("/user/password", handlers.UpdatePassword)
		auth.PUT("/user/avatar", handlers.UpdateAvatar)

		// 话题相关
		auth.POST("/topics", handlers.CreateTopic)
		auth.DELETE("/topics/:id", handlers.DeleteTopic)

		// 帖子相关
		auth.POST("/topics/:id/posts", handlers.CreatePost)
		auth.PUT("/posts/:id", handlers.UpdatePost)
		auth.DELETE("/posts/:id", handlers.DeletePost)

		// 评论相关
		auth.POST("/posts/:id/comment", handlers.CreateComment)
		auth.DELETE("/comments/:id", handlers.DeleteComment)
	}

	// 启动服务器
	r.Run(":8080")
}

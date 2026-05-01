package seed

import (
	"fmt"
	"math/rand"
	"time"
	"wte-server/config"
	"wte-server/models"

	"golang.org/x/crypto/bcrypt"
)

// InitTestData 初始化测试数据
func InitTestData() {
	// 检查是否已有数据
	var userCount int64
	config.DB.Model(&models.User{}).Count(&userCount)
	if userCount > 0 {
		fmt.Println("数据库已有数据，跳过初始化")
		return
	}

	fmt.Println("开始初始化测试数据...")

	// 创建测试用户
	users := createUsers()
	fmt.Printf("创建了 %d 个用户\n", len(users))

	// 创建话题
	topics := createTopics(users)
	fmt.Printf("创建了 %d 个话题\n", len(topics))

	// 创建帖子
	posts := createPosts(users, topics)
	fmt.Printf("创建了 %d 个帖子\n", len(posts))

	// 创建评论
	comments := createComments(users, posts)
	fmt.Printf("创建了 %d 条评论\n", len(comments))

	fmt.Println("测试数据初始化完成！")
}

// createUsers 创建测试用户
func createUsers() []models.User {
	userData := []struct {
		username string
		email    string
		bio      string
		bgColor  string
	}{
		{"admin", "admin@wte.com", "WTE 论坛管理员，热爱技术，乐于分享", "ef4444"},
		{"zhangsan", "zhangsan@wte.com", "全栈开发者，喜欢探索新技术", "f97316"},
		{"lisi", "lisi@wte.com", "前端工程师，React/Vue 爱好者", "f59e0b"},
		{"wangwu", "wangwu@wte.com", "后端工程师，Go/Java 开发者", "10b981"},
		{"zhaoliu", "zhaoliu@wte.com", "产品经理，关注用户体验", "06b6d4"},
		{"qianqi", "qianqi@wte.com", "UI/UX 设计师，追求极致设计", "3b82f6"},
		{"sunba", "sunba@wte.com", "DevOps 工程师，云原生爱好者", "6366f1"},
		{"zhoujiu", "zhoujiu@wte.com", "数据分析师，Python/R 用户", "8b5cf6"},
		{"wushi", "wushi@wte.com", "独立开发者，正在构建自己的产品", "ec4899"},
		{"zheng11", "zheng11@wte.com", "学生党，正在学习编程", "14b8a6"},
	}

	password, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.DefaultCost)

	var users []models.User
	for _, data := range userData {
		user := models.User{
			Username: data.username,
			Email:    data.email,
			Password: string(password),
			Avatar:   fmt.Sprintf("https://ui-avatars.com/api/?name=%s&background=%s&color=fff&size=128", data.username, data.bgColor),
			Bio:      data.bio,
		}
		config.DB.Create(&user)
		users = append(users, user)
	}

	return users
}

// createTopics 创建话题
func createTopics(users []models.User) []models.Topic {
	topicData := []struct {
		name        string
		description string
		userIndex   int
	}{
		{"技术", "编程开发、技术架构、框架工具等技术话题讨论", 0},
		{"前端开发", "HTML/CSS/JavaScript、React、Vue、Angular 等前端技术", 2},
		{"后端开发", "Go、Java、Python、Node.js 等后端技术讨论", 3},
		{"AI 与机器学习", "ChatGPT、Midjourney、TensorFlow、PyTorch 等 AI 工具和技术", 0},
		{"设计", "UI/UX 设计、平面设计、设计工具、设计灵感分享", 5},
		{"生活", "日常生活、兴趣爱好、美食旅行、经验分享", 4},
		{"职场", "职业发展、面试经验、工作感悟、团队管理", 4},
		{"独立开发", "独立开发者交流、产品想法、创业经验", 8},
		{"开源项目", "开源项目推荐、贡献经验、协作开发", 1},
		{"工具推荐", "效率工具、开发工具、生产力软件推荐", 6},
	}

	var topics []models.Topic
	for _, data := range topicData {
		topic := models.Topic{
			Name:        data.name,
			Description: data.description,
			UserID:      users[data.userIndex].ID,
		}
		config.DB.Create(&topic)
		topics = append(topics, topic)
	}

	return topics
}

// createPosts 创建帖子
func createPosts(users []models.User, topics []models.Topic) []models.Post {
	posts := []models.Post{
		{
			Title:     "推荐几个 Cursor 的好用技巧",
			Content:   getPost1Content(),
			TopicID:   topics[0].ID,
			UserID:    users[0].ID,
			ViewCount: 1250,
		},
		{
			Title:     "求助：React 开发者的状态管理选择",
			Content:   getPost2Content(),
			TopicID:   topics[1].ID,
			UserID:    users[2].ID,
			ViewCount: 890,
		},
		{
			Title:     "Go 语言入门学习路线分享",
			Content:   getPost3Content(),
			TopicID:   topics[2].ID,
			UserID:    users[3].ID,
			ViewCount: 2100,
		},
		{
			Title:     "AI 产品推荐：写作类工具对比",
			Content:   getPost4Content(),
			TopicID:   topics[3].ID,
			UserID:    users[4].ID,
			ViewCount: 1560,
		},
		{
			Title:     "有哪些高效记笔记的工具？",
			Content:   getPost5Content(),
			TopicID:   topics[5].ID,
			UserID:    users[7].ID,
			ViewCount: 780,
		},
		{
			Title:     "独立开发一个小站的 3 个技巧",
			Content:   getPost6Content(),
			TopicID:   topics[7].ID,
			UserID:    users[8].ID,
			ViewCount: 2340,
		},
		{
			Title:     "2024 年前端面试经验分享",
			Content:   getPost7Content(),
			TopicID:   topics[6].ID,
			UserID:    users[2].ID,
			ViewCount: 1890,
		},
		{
			Title:     "Midjourney 提示词技巧总结",
			Content:   getPost8Content(),
			TopicID:   topics[3].ID,
			UserID:    users[5].ID,
			ViewCount: 1120,
		},
		{
			Title:     "Docker 常用命令速查",
			Content:   getPost9Content(),
			TopicID:   topics[2].ID,
			UserID:    users[6].ID,
			ViewCount: 1670,
		},
		{
			Title:     "推荐几个好用的 VS Code 插件",
			Content:   getPost10Content(),
			TopicID:   topics[9].ID,
			UserID:    users[1].ID,
			ViewCount: 980,
		},
		{
			Title:     "程序员如何保持健康？",
			Content:   getPost11Content(),
			TopicID:   topics[5].ID,
			UserID:    users[3].ID,
			ViewCount: 1450,
		},
		{
			Title:     "从零开始学习 TypeScript",
			Content:   getPost12Content(),
			TopicID:   topics[1].ID,
			UserID:    users[9].ID,
			ViewCount: 670,
		},
		{
			Title:     "我的开源项目被 1000+ Star 了！",
			Content:   getPost13Content(),
			TopicID:   topics[8].ID,
			UserID:    users[0].ID,
			ViewCount: 3200,
		},
		{
			Title:     "产品经理如何与开发沟通？",
			Content:   getPost14Content(),
			TopicID:   topics[6].ID,
			UserID:    users[4].ID,
			ViewCount: 890,
		},
		{
			Title:     "Python 数据分析入门",
			Content:   getPost15Content(),
			TopicID:   topics[2].ID,
			UserID:    users[7].ID,
			ViewCount: 1100,
		},
	}

	var createdPosts []models.Post
	for _, post := range posts {
		config.DB.Create(&post)
		createdPosts = append(createdPosts, post)
	}

	return createdPosts
}

// 帖子内容函数
func getPost1Content() string {
	return `想给大家说说 Cursor 的体验，这个编辑器对新手很友好。

之前用 VS Code，感觉稍微有点不太习惯。Cursor 界面很简洁，也能直接看到一个预览界面，特别是中文显示完全没问题，用了半个月本人的评价是：感觉还是很不错的。

## 常用快捷键

- Ctrl+K - 快速编辑
- Ctrl+L - 打开聊天
- Tab - 接受建议

## 我的使用心得

1. **代码补全很智能** - 能根据上下文理解意图
2. **重构功能强大** - 选中代码直接说需求就能重构
3. **解释代码** - 选中代码问"这是什么意思"，解释很清晰

大家有什么使用心得欢迎分享！`
}

func getPost2Content() string {
	return `最近在做一个新的 React 项目，在状态管理的选择上有点纠结。

目前考虑的几个选项：

1. **Redux Toolkit** - 生态成熟，但代码量较大
2. **Zustand** - 轻量级，API 简洁
3. **Jotai** - 原子化状态管理
4. **Context + useReducer** - 原生方案

项目规模中等，团队 5 人左右，主要是管理用户状态、主题设置、以及一些全局的 UI 状态。

大家有什么建议吗？最好能说下实际使用体验。`
}

func getPost3Content() string {
	return `作为一个从 Java 转 Go 的开发者，分享一下我的学习路线：

## 第一阶段：基础语法（1-2 周）

- 变量、常量、数据类型
- 控制流（if/for/switch）
- 函数、方法
- 结构体、接口

## 第二阶段：进阶特性（2-3 周）

- Goroutine 和 Channel
- 错误处理
- 反射
- 标准库常用包

## 第三阶段：实战项目（2-4 周）

- Web 开发（Gin/Echo）
- 数据库操作（GORM）
- 微服务实践

## 推荐资源

- 《Go 程序设计语言》
- Go by Example
- Go 官方文档

希望对新入门的朋友有帮助！`
}

func getPost4Content() string {
	return `最近试用了几款 AI 写作工具，简单做个对比：

| 工具 | 优点 | 缺点 | 价格 |
|------|------|------|------|
| Notion AI | 与笔记结合 | 功能较简单 | $10/月 |
| Jasper | 模板丰富 | 贵 | $49/月 |
| Copy.ai | 免费额度多 | 中文支持一般 | 有免费版 |
| 文心一言 | 中文好 | 创意性一般 | 免费 |
| ChatGPT | 通用性强 | 需要翻墙 | $20/月 |

个人推荐：
- 轻度使用：Notion AI 或文心一言
- 专业写作：Jasper
- 日常辅助：ChatGPT

大家有什么其他推荐吗？`
}

func getPost5Content() string {
	return `想找一个适合自己的笔记工具，需求：

- 支持 Markdown
- 跨平台同步
- 代码高亮
- 标签管理
- 全文搜索

目前看了几款：

## Notion
优点：功能全面，数据库强大
缺点：国内同步慢，大文件卡顿

## Obsidian
优点：本地存储，插件丰富
缺点：同步需要额外配置

## Logseq
优点：大纲式编辑，开源免费
缺点：移动端体验一般

## 语雀
优点：国内访问快，团队协作好
缺点：免费版有限制

大家有什么推荐吗？`
}

func getPost6Content() string {
	return `最近独立开发了一个小项目，分享一些经验：

## 1. 先验证需求

不要急着写代码，先用 landing page 验证需求。

我通常会：
- 做一个简单的介绍页
- 收集邮箱看转化率
- 和潜在用户聊聊

## 2. 技术栈选择

选择熟悉的技术，不要为了新技术而新技术。

我的技术栈：
- 前端：Next.js + Tailwind
- 后端：Go + Gin
- 数据库：PostgreSQL
- 部署：Vercel + Railway

## 3. 快速迭代

MVP 上线后根据用户反馈快速迭代。

> 行动胜于完美

第一个版本我只用了 2 周，虽然很简陋，但已经能收到用户反馈了。

大家有什么独立开发的经验欢迎分享！`
}

func getPost7Content() string {
	return `最近面了几家大厂，分享一下面试经验：

## 面试流程

一般 3-4 轮：
1. 一面：基础技术（HTML/CSS/JS）
2. 二面：框架原理（React/Vue）
3. 三面：项目经验 + 算法
4. HR 面：薪资期望

## 高频考点

### JavaScript
- 原型链、闭包、事件循环
- Promise、async/await
- 深拷贝实现

### React
- Fiber 架构
- Hooks 原理
- 性能优化

### 工程化
- Webpack/Vite 配置
- CI/CD 流程
- 代码规范

## 准备建议

1. 刷 LeetCode 中等难度
2. 准备 2-3 个完整项目
3. 了解目标公司业务

祝大家面试顺利！`
}

func getPost8Content() string {
	return `用 Midjourney 半年了，总结一些提示词技巧：

## 基础结构

主体描述 + 风格 + 光线 + 画质 + 参数

## 常用参数

- --ar 16:9 - 宽高比
- --v 6 - 版本
- --style raw - 更写实
- --s 250 - 风格化程度

## 示例

a beautiful girl in a garden, anime style, soft lighting, 
8k, highly detailed --ar 16:9 --niji 5

## 风格关键词

- 写实：photorealistic, 8k, unreal engine
- 动漫：anime, manga, studio ghibli
- 油画：oil painting, impressionist
- 赛博朋克：cyberpunk, neon lights

## 推荐资源

- Midjourney 官方文档
- PromptHero 网站
- 小红书搜索

有问题欢迎交流！`
}

func getPost9Content() string {
	return `整理一下常用的 Docker 命令：

## 镜像操作

# 拉取镜像
docker pull nginx:latest

# 查看镜像列表
docker images

# 删除镜像
docker rmi nginx

# 构建镜像
docker build -t myapp:1.0 .

## 容器操作

# 运行容器
docker run -d -p 80:80 --name mynginx nginx

# 查看运行容器
docker ps

# 查看所有容器
docker ps -a

# 停止容器
docker stop mynginx

# 删除容器
docker rm mynginx

# 进入容器
docker exec -it mynginx bash

## 数据卷

# 创建卷
docker volume create mydata

# 挂载卷
docker run -v mydata:/data nginx

## Docker Compose

# 启动
docker-compose up -d

# 停止
docker-compose down

# 重建
docker-compose up -d --build

建议收藏！`
}

func getPost10Content() string {
	return `分享几个提升效率的 VS Code 插件：

## 开发效率

1. **GitLens** - Git 增强
   - 查看代码历史
   - blame 信息
   - 分支对比

2. **Error Lens** - 错误提示
   - 实时显示错误
   - 比原生的更明显

3. **Auto Rename Tag** - 自动重命名标签
   - 改开头自动改结尾

## 代码美化

4. **Prettier** - 代码格式化
   - 支持多种语言
   - 团队统一风格

5. **Bracket Pair Colorizer** - 括号着色
   - 不同层级不同颜色

## 主题图标

6. **Dracula Official** - 主题
   - 配色舒服
   - 对比度适中

7. **Material Icon Theme** - 文件图标
   - 图标丰富
   - 识别度高

## AI 辅助

8. **GitHub Copilot** - AI 代码补全
9. **Codeium** - 免费替代方案

大家还有什么推荐的插件？`
}

func getPost11Content() string {
	return `做程序员几年了，总结一些健康建议：

## 颈椎保护

- 显示器与视线平齐
- 每 1 小时活动脖子
- 推荐做颈椎操

## 眼睛保护

- 20-20-20 法则：每 20 分钟看 20 英尺外 20 秒
- 使用护眼模式
- 定期检查视力

## 手腕保护

- 使用人体工学键盘/鼠标
- 手腕保持自然姿势
- 做手腕拉伸运动

## 运动建议

- 每周至少 3 次有氧运动
- 游泳对颈椎很好
- 瑜伽改善体态

## 饮食作息

- 少喝含糖饮料
- 多吃蔬菜水果
- 保证 7-8 小时睡眠

身体是革命的本钱，大家要注意健康啊！`
}

func getPost12Content() string {
	return `给初学者的 TypeScript 学习指南：

## 为什么学 TS？

- 类型安全，减少运行时错误
- 更好的 IDE 支持
- 便于团队协作和维护

## 基础类型

// 基本类型
let name: string = "Alice"
let age: number = 25
let isActive: boolean = true

// 数组
let numbers: number[] = [1, 2, 3]
let names: Array<string> = ["a", "b"]

// 对象
interface Person {
  name: string
  age: number
}

let person: Person = { name: "Bob", age: 30 }

## 进阶特性

- 泛型（Generics）
- 类型推断
- 联合类型
- 类型守卫

## 学习资源

1. TypeScript 官方文档
2. TypeScript 入门教程
3. 重构 JavaScript 项目练习

有任何问题欢迎提问！`
}

func getPost13Content() string {
	return `太激动了！我的开源项目今天突破 1000 Star 了！

## 项目介绍

是一个 React 组件库，主打轻量和易用。

GitHub 地址：https://github.com/example/ui-lib

## 开源心得

### 1. 文档很重要
- README 要写清楚
- 提供在线 Demo
- 写使用教程

### 2. 持续维护
- 及时回复 Issue
- 定期更新版本
- 接受社区贡献

### 3. 推广渠道
- 在 V2EX、掘金分享
- 写技术文章介绍
- 在相关项目下推荐

## 感谢

感谢所有贡献者和使用者！

欢迎 Star 和 PR！`
}

func getPost14Content() string {
	return `作为一个 PM，分享一些与开发沟通的经验：

## 1. 需求要清晰

- 用户故事描述清楚
- 验收标准明确
- 提供原型图

## 2. 技术要尊重

- 不懂就问，不要瞎指挥
- 给开发估算时间
- 技术债务要留出时间

## 3. 变更要慎重

- 避免频繁改需求
- 变更要说明原因
- 接受时间成本

## 4. 沟通技巧

- 站会保持简短
- 文档比口头靠谱
- 及时同步信息

## 5. 建立信任

- 一起解决问题
- 认可开发的工作
- 共同承担风险

好的沟通是项目成功的一半！`
}

func getPost15Content() string {
	return `分享 Python 数据分析的学习路径：

## 核心库

1. **NumPy** - 数值计算
   - 数组操作
   - 数学运算

2. **Pandas** - 数据处理
   - DataFrame 操作
   - 数据清洗

3. **Matplotlib** - 数据可视化
   - 基础图表
   - 自定义样式

## 示例代码

import pandas as pd
import matplotlib.pyplot as plt

# 读取数据
df = pd.read_csv('data.csv')

# 查看统计信息
print(df.describe())

# 简单可视化
df['column'].hist()
plt.show()

## 学习资源

- 《Python 数据科学手册》
- Kaggle 入门教程
- 官方文档

有问题可以交流！`
}

// createComments 创建评论
func createComments(users []models.User, posts []models.Post) []models.Comment {
	commentContents := []string{
		"感谢分享，很有用！",
		"收藏了，慢慢看",
		"写得很详细，学习了",
		"请问有相关的资源推荐吗？",
		"确实是这样，我也遇到过",
		"补充一点，还可以...",
		"这个观点很有意思",
		"能详细说说吗？",
		"已经用上了，效果不错",
		"马克一下",
		"太强了！",
		"受教了",
		"请问更新频率是怎样的？",
		"这个方案我们也在用",
		"有没有相关的开源项目？",
		"正需要这个，谢谢！",
		"学到了新技能",
		"期待更多分享",
		"这个思路很棒",
		"请问有中文版吗？",
	}

	r := rand.New(rand.NewSource(time.Now().UnixNano()))
	var comments []models.Comment

	// 为每个帖子创建 2-6 条评论
	for _, post := range posts {
		commentCount := r.Intn(5) + 2 // 2-6 条

		for i := 0; i < commentCount; i++ {
			userIndex := r.Intn(len(users))
			contentIndex := r.Intn(len(commentContents))

			comment := models.Comment{
				Content: commentContents[contentIndex],
				PostID:  post.ID,
				UserID:  users[userIndex].ID,
			}

			// 30% 概率创建二级评论
			if i > 0 && r.Float32() < 0.3 {
				parentID := comments[len(comments)-1].ID
				comment.ParentID = &parentID
			}

			config.DB.Create(&comment)
			comments = append(comments, comment)
		}
	}

	return comments
}

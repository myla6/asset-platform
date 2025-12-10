# Getting Started

**第一次运行此项目，必须要做的事情！**

## 开发环境

根目录创建一个 .env 文件，把 .env.example 里的远程开发数据库的配置粘贴进去

```bash
# 安装依赖包
$ pnpm i

# 开发愉快的开发
$ pnpm dev
```

## 线上部署

线上部署需要注入运行时环境变量

数据库地址
DATABASE_URL=xxx

语音转文字服务
TTS_GATEWAY=xxx

```bash
# 安装依赖包
$ pnpm i

# 部署数据库脚本
$ pnpm db:deploy

# 执行初始化数据（现在是为了偷懒，并不是最佳实践）
$ pnpm db:seed

# 编译
$ pnpm build

# 启动（前台）
$ pnpm start
```

## PostgreSQL 开发数据库环境

> 前端同学如果没有相关 docker 环境，直接忽略，连远程数据库就行

### 概述

本项目使用 Docker Compose 来运行 PostgreSQL 开发数据库环境，包含：

- PostgreSQL 16 数据库

### 快速开始

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 停止服务
docker-compose down

# 停止并删除数据卷（重置数据库）
docker-compose down -v

# 查看数据库日志
docker-compose logs postgres

# 进入数据库容器（默认账号密码都是 postgres）
docker-compose exec postgres psql -U postgres -d asset_platform_local

# 备份数据库
docker-compose exec postgres pg_dump -U postgres asset_platform_local > backup.sql

# 恢复数据库
docker-compose exec -T postgres psql -U postgres -d asset_platform_local < backup.sql
```

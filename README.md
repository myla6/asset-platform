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

### 图片管理（阿里云 OSS 私有桶：预签名 PUT 上传 + 预签名 GET 预览）

本项目的 `/admin/image` 图片管理走 **OSS 私有桶**最佳实践：前端不接触密钥，上传/预览都通过服务端生成短时签名 URL。

#### 需要的环境变量

```bash
# OSS
OSS_ACCESS_KEY_ID=xxx
OSS_ACCESS_KEY_SECRET=xxx
OSS_BUCKET=asset-platform-img
OSS_ENDPOINT_HOST=oss-cn-chengdu.aliyuncs.com

# 可选：如果你后续加了 CDN / 自定义域名，填 https://img.xxx.com
# OSS_PUBLIC_BASE_URL=
```

#### OSS 控制台必须配置

- **Bucket 权限**：私有（并保持“阻止公共访问”开启也没问题）
- **CORS**（跨域规则，至少包含）：
  - AllowedOrigin：先用 `*` 跑通，稳定后改成你的后台域名（如 `http://<server-ip>:3010`）
  - AllowedMethod：`PUT` `GET` `HEAD`
  - AllowedHeader：`*`
  - ExposeHeader：`ETag`

#### 功能验证

- 登录后访问：`/admin/image`
- 拖拽上传一张图片
- 列表能看到缩略图（注意：预览 URL 是短时签名链接，会过期，刷新会重新签名）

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

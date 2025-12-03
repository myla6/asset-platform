#!/usr/bin/env bash

# 镜像仓库（示例地址，实际部署时请替换为自己的仓库）
DOCKER_REPO="registry.example.com"
DOCKER_LABEL="latest"
# 如需私有仓库登录，请在部署环境中自行配置 docker login，这里不写死账号密码


# 启动容器（示例脚本，根据自己项目名调整 SERVER_NAME）
SERVER_NAME="asset-platform"
docker-compose -f docker-compose.${SERVER_NAME}.yml down || true
docker rmi -f $DOCKER_REPO/javascript/${SERVER_NAME}:$DOCKER_LABEL || true
docker pull $DOCKER_REPO/javascript/${SERVER_NAME}:$DOCKER_LABEL
docker-compose -f docker-compose.${SERVER_NAME}.yml up -d
echo "pull ${SERVER_NAME} finished."

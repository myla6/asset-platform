pipeline {
    agent any

    environment {
        // Docker 镜像名，建议和 GitHub 仓库英文名一致
        IMAGE_NAME = 'asset-platform'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"

        // 在 Jenkins 中配置一个「Secret text」凭据，ID 比如 asset-platform-db-url
        DATABASE_URL = credentials('asset-platform-db-url')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                docker build \
                  --build-arg DATABASE_URL="$DATABASE_URL" \
                  -t ${IMAGE_NAME}:${IMAGE_TAG} \
                  -f Dockerfile-dev .
                '''
            }
        }

        stage('Run Migrations (optional)') {
            when {
                expression { return false } // 如需在部署阶段单独跑迁移，可改成 true 并补充命令
            }
            steps {
                echo '在这里根据需要执行 db:deploy 等命令'
            }
        }

        // 保留原来的本地 Docker 运行（相当于本机验证容器能否启动）
        stage('Deploy (local Docker)') {
            steps {
                sh '''
                docker rm -f ${IMAGE_NAME} || true

                docker run -d --name ${IMAGE_NAME} \
                  -p 3010:3010 \
                  -e DATABASE_URL="$DATABASE_URL" \
                  ${IMAGE_NAME}:${IMAGE_TAG}
                '''
            }
        }

        // 新增：真正部署到云服务器的阶段
        stage('Deploy to Cloud') {
            steps {
                // 这里的 ssh-root-asset-platform 要和你在 Jenkins 凭据里配置的 ID 一致
                sshagent (credentials: ['ssh-root-asset-platform']) {
                    sh '''
                    ssh -o StrictHostKeyChecking=no root@47.108.198.49 '
                      cd /root/asset-platform &&
                      git pull origin main &&
                      pnpm install &&
                      pnpm db:deploy &&
                      pnpm build &&
                      pm2 restart asset-platform || pm2 start "pnpm exec next start --port 3010 --hostname 0.0.0.0" --name asset-platform
                    '
                    '''
                }
            }
        }
    }
}

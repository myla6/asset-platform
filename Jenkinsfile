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
                  -f Dockerfile-prod .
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

        stage('Deploy') {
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
    }
}



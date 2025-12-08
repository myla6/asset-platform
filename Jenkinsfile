pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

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

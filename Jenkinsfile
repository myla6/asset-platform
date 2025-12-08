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
                // 把 SSH 私钥绑定到一个临时文件变量 SSH_KEY
                withCredentials([sshUserPrivateKey(credentialsId: 'ssh-root-asset-platform',
                                                  keyFileVariable: 'SSH_KEY',
                                                  usernameVariable: 'SSH_USER')]) {
                    sh '''
                    ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no root@47.108.198.49 '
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

pipeline {
  agent any

  options {
    timestamps()
    timeout(time: 1, unit: 'HOURS')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  environment {
    DOCKER_REGISTRY = 'docker.io'
    DOCKER_REPO     = 'medibook'
    IMAGE_TAG       = "${BUILD_NUMBER}"
    KUBECONFIG      = credentials('kubeconfig')
    NAMESPACE       = 'medibook'
    SERVICES        = 'auth-service,appointment-service,notification-service,api-gateway'
  }

  stages {

    stage('Checkout') {
      steps {
        echo '================================'
        echo 'Stage: Checkout Code'
        echo '================================'
        checkout scm
        sh 'git log --oneline -1'
      }
    }

    stage('Install Dependencies') {
      steps {
        echo '================================'
        echo 'Stage: Install Dependencies'
        echo '================================'
        sh 'npm install -g pnpm'
        sh 'pnpm install --frozen-lockfile'
      }
    }

    stage('Lint') {
      steps {
        echo '================================'
        echo 'Stage: Lint Code'
        echo '================================'
        sh 'pnpm -r lint'
      }
    }

    stage('Test') {
      steps {
        echo '================================'
        echo 'Stage: Run Tests'
        echo '================================'
        sh 'pnpm -r test:coverage'
      }
    }

    stage('Build') {
      steps {
        echo '================================'
        echo 'Stage: Build'
        echo '================================'
        sh 'pnpm -r build'
      }
    }

    stage('Build Docker Images') {
      steps {
        echo '================================'
        echo 'Stage: Build Docker Images'
        echo '================================'
        script {
          def services = env.SERVICES.split(',')
          services.each { service ->
            sh "docker build -t ${DOCKER_REGISTRY}/${DOCKER_REPO}/${service}:${IMAGE_TAG} -f Dockerfile --target ${service} ."
            sh "docker tag ${DOCKER_REGISTRY}/${DOCKER_REPO}/${service}:${IMAGE_TAG} ${DOCKER_REGISTRY}/${DOCKER_REPO}/${service}:latest"
          }
        }
      }
    }

    stage('Push Docker Images') {
      when { branch 'main' }
      steps {
        echo '================================'
        echo 'Stage: Push Docker Images'
        echo '================================'
        withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
          sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
          script {
            def services = env.SERVICES.split(',')
            services.each { service ->
              sh "docker push ${DOCKER_REGISTRY}/${DOCKER_REPO}/${service}:${IMAGE_TAG}"
              sh "docker push ${DOCKER_REGISTRY}/${DOCKER_REPO}/${service}:latest"
            }
          }
        }
      }
    }

    stage('Deploy to Kubernetes') {
      when { branch 'main' }
      steps {
        echo '================================'
        echo 'Stage: Deploy to Kubernetes'
        echo '================================'
        sh '''
          kubectl apply -f k8s/namespace.yaml
          kubectl apply -f k8s/secrets.yaml
          kubectl apply -f k8s/configmap.yaml
          kubectl apply -f k8s/postgres-statefulset.yaml
          kubectl apply -f k8s/redis-deployment.yaml
          kubectl apply -f k8s/auth-service-deployment.yaml
          kubectl apply -f k8s/appointment-service-deployment.yaml
          kubectl apply -f k8s/notification-service-deployment.yaml
          kubectl apply -f k8s/api-gateway-deployment.yaml
        '''
        script {
          def deployments = ['auth-service', 'appointment-service', 'notification-service', 'api-gateway']
          deployments.each { d ->
            sh "kubectl rollout status deployment/${d} -n ${NAMESPACE} --timeout=180s"
          }
        }
      }
    }

    stage('Health Check') {
      when { branch 'main' }
      steps {
        echo '================================'
        echo 'Stage: Health Check'
        echo '================================'
        sh '''
          kubectl get pods -n "$NAMESPACE"
          kubectl get svc -n "$NAMESPACE"
        '''
        script {
          def deployments = ['auth-service', 'appointment-service', 'notification-service', 'api-gateway']
          deployments.each { d ->
            sh """
              READY=\$(kubectl get deployment/${d} -n ${NAMESPACE} -o jsonpath='{.status.readyReplicas}')
              DESIRED=\$(kubectl get deployment/${d} -n ${NAMESPACE} -o jsonpath='{.spec.replicas}')
              if [ "\$READY" != "\$DESIRED" ]; then
                echo "Deployment ${d} not healthy: \$READY/\$DESIRED ready"
                exit 1
              fi
              echo "Deployment ${d} healthy: \$READY/\$DESIRED ready"
            """
          }
        }
      }
    }
  }

  post {
    always {
      echo '================================'
      echo 'Pipeline Finished'
      echo '================================'
      junit allowEmptyResults: true, testResults: '**/test-results.xml'
      archiveArtifacts artifacts: '**/coverage/**', allowEmptyArchive: true
      sh 'docker image prune -f || true'
      cleanWs()
    }
    success {
      echo 'Pipeline succeeded!'
    }
    failure {
      echo 'Pipeline failed!'
      script {
        if (env.BRANCH_NAME == 'main') {
          echo 'Rolling back to previous revision for all services...'
          def deployments = ['auth-service', 'appointment-service', 'notification-service', 'api-gateway']
          deployments.each { d ->
            sh "kubectl rollout undo deployment/${d} -n ${NAMESPACE} || true"
          }
        }
      }
    }
  }
}

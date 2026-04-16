pipeline {
    agent any

    tools {
        // Define the Node.js tool (Must correspond to the name configured in Jenkins Global Tool Configuration)
        nodejs 'node'
    }

    stages {
        stage('Checkout') {
            steps {
                // Clone directly from the provided GitHub public repository
                git branch: 'main', url: 'https://github.com/RamadeviSCaptiv/Digivista.git'
            }
        }

        stage('Install Dependencies') {
            steps {
                script {
                    echo 'Installing NPM dependencies and Playwright Browsers...'
                    // Cross-platform check: use 'sh' for Linux/macOS and 'bat' for Windows agents.
                    if (isUnix()) {
                        sh 'npm install'
                        sh 'npx playwright install'
                    } else {
                        bat 'npm install'
                        bat 'npx playwright install'
                    }
                }
            }
        }

        stage('Run Tests') {
            steps {
                script {
                    echo 'Running Cucumber Test Suite...'
                    try {
                        if (isUnix()) {
                            sh 'npm run test'
                        } else {
                            bat 'npm run test'
                        }
                    } catch (err) {
                        echo "Tests failed, but proceeding to generate reports. Error: ${err}"
                        // Mark the stage as UNSTABLE so the build doesn't appear entirely broken but flags test failures
                        currentBuild.result = 'UNSTABLE'
                    }
                }
            }
        }
    }

    post {
        always {
            script {
                echo 'Publishing Allure and HTML Reports...'
            }

            // Using the Jenkins Allure Reporting Plugin to process "allure-results" directly
            // Ensure the Allure Jenkins Plugin and Allure Commandline are configured in Jenkins!
            allure includeProperties: false, jdk: '', results: [[path: 'allure-results']]

            // Also keep the Cucumber summary HTML report available under Jenkins Artefacts
            archiveArtifacts artifacts: 'cucumber-report.html', allowEmptyArchive: true
        }
    }
}

# Ideation Station - Project Migration & Deployment Guide

This project was bootstrapped in Firebase Studio. Follow these steps to take full control of your project, move it to GitHub, and deploy it to Firebase.

## Part 1: Get the Code on Your Computer

1.  **Create a Folder:** Create a new, empty folder on your computer named `ideation-station-app`.
2.  **Copy Files:** Manually copy all the files and folders from the final XML output provided by the AI into the `ideation-station-app` folder you just created. Make sure you create the `.env.local` file as well.

## Part 2: Run The Project Locally

1.  **Open Terminal:** Open a terminal/command prompt inside your `ideation-station-app` folder.
2.  **Install Dependencies:** This command reads your `package.json` file and installs all the necessary libraries for the project to run.
    ```bash
    npm install
    ```
3.  **Run the Local Development Server:** This command starts the app on your computer so you can see it in your browser.
    ```bash
    npm run dev
    ```

## Part 3: Push Your Project to GitHub

These commands will upload your local project files to your GitHub repository.

1.  **Initialize Git:** Turns your project folder into a Git repository.
    ```bash
    git init -b main
    ```
2.  **Add All Files:** Stages all your files to be committed.
    ```bash
    git add .
    ```
3.  **Commit Your Files:** Saves a snapshot of your project.
    ```bash
    git commit -m "Initial project commit from Firebase Studio"
    ```
4.  **Link to Your GitHub Repo:** Connects your local folder to your repository on GitHub. **Replace the URL with your own.**
    ```bash
    git remote add origin https://github.com/illuminatibankai-design/ideation-station-app.git
    ```
5.  **Upload Your Code:** Pushes your committed files to GitHub.
    ```bash
    git push -u origin main
    ```

## Part 4: Deploy Your App to Firebase

These commands connect your local project to your Firebase account and deploy your app so it's live on the internet.

1.  **Install Firebase Tools (if you haven't already):** This is a one-time setup command.
    ```bash
    npm install -g firebase-tools
    ```
2.  **Log In to Firebase:** This will open a browser window for you to sign in to the Google account associated with your Firebase project.
    ```bash
    firebase login
    ```
3.  **Deploy Your App:** This command builds your Next.js application and deploys it to Firebase Hosting. Run this anytime you want to publish an update.
    ```bash
    firebase deploy --only hosting
    ```
Your app is now fully under your control, connected to your GitHub, and deployable to Firebase. The backend database and authentication will continue to work because the connection details are stored securely in your project's environment variables.

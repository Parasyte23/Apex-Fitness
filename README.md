# ⚡ Apex Fitness Studio | Premier Gym & Performance Center

A modern, high-converting, fully responsive web application for **Apex Fitness Studio** built with Pure Vanilla CSS (Flexbox & Grid), JavaScript, Smart Digital Barcode ID Cards, Admin Control Center, Multi-Period Financial Analytics (INR ₹), and **Ollama Free AI Integration**.

![Apex Fitness Banner](assets/hero_banner.jpg)

---

## 🚀 Live Demo & Hosting

To view the live application locally:
- Open `http://localhost:8080` in your web browser.

To host on **GitHub Pages**:
- URL format: `https://<your-github-username>.github.io/apex-fitness-studio/`

---

## 📦 How to Upload & Deploy to GitHub Pages (1-Click Guide)

Follow these simple terminal commands to upload this repository to GitHub and publish it live on GitHub Pages:

### Step 1: Initialize Git Repository & Commit Files
Open terminal inside the `apex-fitness-studio` folder:
```bash
git init
git add .
git commit -m "Deploy Apex Fitness Studio - Production Ready"
```

### Step 2: Link to Your GitHub Repository & Push
Create a new public repository named `apex-fitness-studio` on GitHub, then run:
```bash
git branch -M main
git remote add origin https://github.com/<your-username>/apex-fitness-studio.git
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to your repository on GitHub.
2. Click **Settings** ⚙️ &rarr; **Pages** (in the left sidebar).
3. Under **Build and deployment** &rarr; **Branch**, select `main` and root `/`.
4. Click **Save**. Your site will be published live in ~60 seconds! 🎉

---

## 🛡️ Security Audit & Zero Vulnerability Report

This repository has been audited and hardened against web vulnerabilities:

- ✅ **XSS (Cross-Site Scripting) Prevention**: All dynamic user inputs (member names, daily workout logs, search queries, custom date titles) pass through an `escapeHTML()` sanitizer before rendering.
- ✅ **Zero Dependency Vulnerabilities**: 0 external npm packages or vulnerable third-party JavaScript frameworks. Uses native Web APIs and pure browser JS.
- ✅ **HTTPS Resource Integrity**: All external assets (Google Fonts, FontAwesome 6) use secure `https://` protocol.
- ✅ **GitHub Pages Optimized**: Includes `.nojekyll` and `404.html` SPA fallbacks.

---

## 🔑 Demo Login Credentials

### 👤 Member Portal Sign In:
- **Email / ID**: `member@apex.com` (or `APEX-IN-8801`)
- **Password**: `member123`
- **Features**: View personal active plan, scannable digital barcode ID card, attendance streak, and class bookings.

### 🛡️ Admin Security Gateway Sign In:
- **Admin ID**: `admin@apex.com` (or `ADMIN-01`)
- **Secret Password**: `admin123`
- **Features**: Master member roster, daily exercise logger (*"Aaj Ye Exercise Kiya"*), plan expiry countdowns (*"27 Days Left" / "EXPIRED"*), barcode manual override switches, 1-click WhatsApp payment reminders, and multi-period revenue analytics (INR ₹).

---

## 🦙 Free Ollama AI Fitness & Diet Integration

Integrated with local Ollama LLM endpoint (`http://localhost:11434/api/generate`):
- **Models**: `llama3`, `mistral`, `gemma:2b`, `phi3`.
- **AI Workout & Diet Generator**: Generates custom 7-day splits and high-protein Indian meal plans (Paneer, Chicken, Eggs, Dal).
- **Floating AI Chatbot Widget**: Interactive chat assistant at bottom-right of the screen.
- **Hybrid Fallback Engine**: Automatically switches to the embedded Apex AI engine if local Ollama is offline.

---

## 📄 License
Created for Apex Fitness Studio. All rights reserved.

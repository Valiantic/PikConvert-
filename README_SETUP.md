# PikConvert MVP Setup Guide

This project uses **Next.js** (Frontend) and **Convex** (Backend).

## Prerequisites
- Node.js 18+
- A Convex account (free tier works great)

## Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Initialize Convex:**
   Run the following command to set up your Convex project and environment variables:
   ```bash
   npx convex dev
   ```
   *This will prompt you to log in and create a project. It will also generate `.env.local` automatically.*

3. **Run the Development Server:**
   In a separate terminal:
   ```bash
   npm run dev
   ```

4. **Open the Application:**
   Navigate to [http://localhost:3000](http://localhost:3000).

## Core Features
- **HEIC Support:** Seamlessly convert iPhone HEIC photos to JPG, PNG, or WEBP.
- **Batch Processing:** Upload dozens of files and convert them simultaneously.
- **Privacy First:** Files are temporarily stored in Convex Storage and auto-deleted after 15 minutes via a scheduled Cron job.
- **Industrial UI:** A high-performance, technical aesthetic designed for speed and clarity.

## Tech Stack
- **Frontend:** Next.js 15+, Tailwind CSS 4, Framer Motion, Lucide React.
- **Backend:** Convex (Real-time DB, File Storage, Actions, Crons).
- **Processing:** Sharp (High-performance Node.js image processing).

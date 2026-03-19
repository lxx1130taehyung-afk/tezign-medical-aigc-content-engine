<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/c4ff4c40-31b7-49e3-ba60-488a5da76e22

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create `.env.local` and set your Gemini API key (prefer `VITE_GEMINI_API_KEY` for local Vite runtime):
   ```bash
   VITE_GEMINI_API_KEY=your_key_here
   ```
3. Run the app:
   `npm run dev`

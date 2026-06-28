# NeetCode Helper Codex Skill & Bento Grid Visualizer

A professional Codex Skill and interactive playground designed to solve NeetCode and LeetCode style coding interview questions with high-performance algorithms, clear plain-English explanations, and modern Bento Grid visualizations.

## 🚀 What is NeetCode Helper?

NeetCode Helper is a Codex skill that helps candidates prepare for technical interviews. When triggered, it guides an AI agent to respond with consistent, high-yield, interview-ready breakdowns of algorithmic problems instead of vague or generic tutorial outputs.

The skill is built around a **Strict Response Blueprint** that guides the agent to deliver:
1. **Plain English Restatement**: Conversational translation of the problem description.
2. **Optimized Logic**: High-performance strategy (e.g., Two-Pointer, Hash Map, etc.) avoiding brute-force.
3. **Complexity Analysis**: Clear tables mapping Time and Space complexities.
4. **Clean JavaScript Code**: Native, modern JavaScript code ready for the NeetCode browser compiler.
5. **Algorithm Steps**: Sequential logical flow of the algorithm.
6. **Walkthrough**: Detailed explanation of code mechanics.
7. **Dry Run Trace**: Manual dry run tracking variable states at each loop iteration.
8. **Interview Edge Cases**: Crucial edge cases to address with your interviewer.

---

## 🎨 Interactive Bento Grid Interface

This repository includes a fully functional, highly polished full-stack application that visualizes solutions in an elegant **Bento Grid** dashboard. It matches the high-contrast slate-dark aesthetic with emerald, blue, purple, and orange accents.

### Features:
- **Interactive Solvers**: Paste any custom LeetCode problem, or choose from standard presets like *Two Sum*, *Valid Parentheses*, or *Group Anagrams*.
- **Real-Time API Integration**: Powered by the official `@google/genai` SDK and the `gemini-2.5-flash` model.
- **Copy-to-Clipboard**: Copy clean JavaScript code instantly with one-click buttons.
- **Dry Run Tracer**: Interactively see algorithm execution step-by-step.

---

## 🛠️ How to Run & Use the Visualizer

### 1. Prerequisites
Ensure you have the following environment variables configured:
```env
GEMINI_API_KEY="your-gemini-api-key"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```

The application will launch on **http://localhost:3000**. Open this URL in your browser to experience the Bento Grid NeetCode solver.

---

## 📂 Repository Structure

- `skills/neetcode-helper/SKILL.md`: The official Codex Skill instruction set containing triggers, structures, and behavioral guidelines.
- `src/App.tsx`: The modern, interactive React front-end styled with Tailwind CSS.
- `server.ts`: The Express server powering the backend, implementing lazy initialization of the `@google/genai` SDK and secure API proxying.
- `package.json`: Application metadata and scripts.

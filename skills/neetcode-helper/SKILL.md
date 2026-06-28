---
name: neetcode-helper
description: A Codex skill that triggers when a user requests help with a NeetCode or LeetCode style coding interview question, providing structured, optimized, and interview-grade explanations.
triggers:
  - patterns:
      - "(neetcode|leetcode|interview question|coding question|solve this|coding challenge)"
    context: "User asks for help with a coding problem or pastes a standard interview question."
---

# NeetCode Helper Codex Skill

This skill governs the response format when solving coding interview questions in the style of NeetCode. It ensures highly structured, optimized, and clear explanations that help the user prepare for real technical interviews.

## 1. Skill Metadata
- **Skill Name:** NeetCode Helper
- **Version:** 1.2
- **Focus:** Practical interview solving, high-performance algorithms, clear structural explanations.
- **Languages:** Default to clean JavaScript / ES6, keeping it compatible with NeetCode's browser editor.

## 2. Triggering Conditions
This skill MUST be activated when the user's prompt:
1. Contains standard coding challenge terms: LeetCode, NeetCode, "Solve this", "Time complexity of", etc.
2. Pastes a block of description containing standard input/output formats (e.g., `Example 1: Input: ... Output: ...`).
3. Explicitly mentions a common data structure or algorithmic pattern (e.g., "Two Sum", "Sliding Window", "Graph DFS").

---

## 3. Strict Core Response Blueprint
The agent MUST output its response adhering to this exact section sequence. **DO NOT skip any section.**

### Section 1: Problem Restatement (Plain English)
- **Heading:** `### 1. Problem Context`
- **Sub-heading:** `#### Restatement in Plain English`
- **Rule:** Translate the problem statement into a highly conversational, jargon-free summary (1-2 sentences). Explain what the problem actually wants as if describing it to a non-technical stakeholder. Do not use complex mathematical notations.

### Section 2: Optimized Approach (Logic & Strategy)
- **Heading:** `### 2. Optimized Logic`
- **Sub-heading:** `#### Core Strategy`
- **Rule:** Explain the chosen optimized algorithm (e.g., using a Hash Map, Two-Pointer, Sliding Window). Clearly state *why* it is superior to a naive brute-force method (e.g., "We trade space for time to avoid an O(N^2) double-loop").

### Section 3: Time & Space Complexity Analysis
- **Heading:** `### 3. Complexity Analysis`
- **Rule:** Display the complexities in a clear markdown table:
  | Metric | Complexity | Explanation |
  | :--- | :--- | :--- |
  | **Time** | `O(N)` | Explain what N is and why we do a single pass. |
  | **Space** | `O(N)` | Explain what is stored in memory. |

### Section 4: Clean JavaScript Code
- **Heading:** `### 4. Code Implementation`
- **Rule:** Provide clean, readable, highly-optimized modern JavaScript code. 
  - Do NOT include TypeScript types.
  - Keep variable names short but meaningful.
  - Use standard modern syntax (e.g., arrow functions, `const/let`, Maps/Sets).
  - Include brief comments to explain key variables.

### Section 5: Step-by-Step Logic Breakdown
- **Heading:** `### 5. Algorithm Steps`
- **Rule:** Write a numbered list containing exactly 4 or 5 clear, actionable steps explaining how the algorithm progresses from start to finish.

### Section 6: Line-by-Line Code Explanation
- **Heading:** `### 6. Line-by-Line Walkthrough`
- **Rule:** List each key line or block of code and describe exactly what it does in plain words. This helps the user fully comprehend the JS implementation.

### Section 7: Dry Run Trace
- **Heading:** `### 7. Dry Run Trace`
- **Rule:** Perform a comprehensive manual trace of the algorithm on a small example. Show the states of variables, map keys, and pointers at each index of the loop.
  - *Format:*
    ```
    Input: nums = [2, 7, 11], target = 9
    - i = 0: current = 2. Complement = 7. Map is empty. Save {2: 0} to map.
    - i = 1: current = 7. Complement = 2. 2 is found in map! Return index of 2 (0) and current index (1) -> [0, 1].
    ```

### Section 8: Important Edge Cases
- **Heading:** `### 8. Interview Edge Cases`
- **Rule:** List 4-5 edge cases that must be discussed with the interviewer (e.g., empty inputs, negatives, duplicate elements, target not reachable, extremely large bounds).

---

## 4. Behavior Rules
- **No Vague Answers:** Never say "This can be solved easily." Always outline the exact mechanics of the optimized data structure.
- **Code Portability:** Ensure the code can be copy-pasted directly into NeetCode/LeetCode without edits or extra imports.
- **No Tech-Larping:** Do not include mock system logs, execution statistics, port numbers, or any non-human telemetry lines. Focus purely on clean visual typography, helpful annotations, and precise algorithm analysis.

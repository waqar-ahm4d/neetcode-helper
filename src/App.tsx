import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Copy, 
  Check, 
  Terminal, 
  Cpu, 
  Clock, 
  Layers, 
  AlertCircle, 
  BookOpen, 
  Code2, 
  Sparkles, 
  HelpCircle,
  FileCode2,
  ChevronRight,
  RefreshCw,
  Info
} from 'lucide-react';

// Define the interface matching the backend schema
interface SolutionData {
  problemName: string;
  plainEnglishRestatement: string;
  optimizedApproachName: string;
  optimizedApproachDescription: string;
  timeComplexity: string;
  spaceComplexity: string;
  optimizationTag: string;
  cleanCode: string;
  algorithmSteps: string[];
  dryRun: {
    example: string;
    steps: string;
  };
  edgeCases: string[];
  lineByLineExplanation: string[];
}

// Preset interview questions
const PRESET_PROBLEMS = [
  {
    id: 'two-sum',
    name: 'Two Sum',
    difficulty: 'Easy',
    pattern: 'Arrays & Hashing',
    prompt: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].`
  },
  {
    id: 'valid-parentheses',
    name: 'Valid Parentheses',
    difficulty: 'Easy',
    pattern: 'Stack',
    prompt: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "()[]{}"
Output: true`
  },
  {
    id: 'group-anagrams',
    name: 'Group Anagrams',
    difficulty: 'Medium',
    pattern: 'Arrays & Hashing',
    prompt: `Given an array of strings strs, group the anagrams together. You can return the answer in any order.

An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.

Example 1:
Input: strs = ["eat","tea","tan","ate","nat","bat"]
Output: [["bat"],["nat","tan"],["ate","eat","tea"]]`
  },
  {
    id: 'container-with-most-water',
    name: 'Container With Most Water',
    difficulty: 'Medium',
    pattern: 'Two Pointers',
    prompt: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.

Notice that you may not slant the container.

Example 1:
Input: height = [1,8,6,2,5,4,8,3,7]
Output: 49`
  }
];

// Pre-loaded Two Sum solution for instant polished experience on page load
const INITIAL_SOLUTION: SolutionData = {
  problemName: "Two Sum",
  plainEnglishRestatement: "Given an array of numbers and a target sum, find the indices of the two numbers that add up to that target. We are guaranteed exactly one solution, and we cannot use the same index twice.",
  optimizedApproachName: "One-Pass Hash Map",
  optimizedApproachDescription: "Trade space for time by storing the complement (target - current) in a Hash Map. As we iterate, we check if the current number is already a needed complement for a previous element.",
  timeComplexity: "O(n)",
  spaceComplexity: "O(n)",
  optimizationTag: "Linear Scan",
  cleanCode: `const twoSum = (nums, target) => {
  const prevMap = new Map(); // val : index
  
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (prevMap.has(diff)) {
      return [prevMap.get(diff), i];
    }
    prevMap.set(nums[i], i);
  }
};`,
  algorithmSteps: [
    "Initialize an empty hash map to store visited numbers and their indices.",
    "Iterate through array elements one by one using a single loop.",
    "Calculate the difference (target - current value) needed to reach target.",
    "Check if the difference exists in our hash map; if found, return current index and stored index.",
    "If not found, insert the current number and its index into the map and continue."
  ],
  dryRun: {
    example: "nums: [2, 7, 11], target: 9",
    steps: "i=0: current=2. diff=7. Map={}. diff not in Map. map.set(2, 0).\ni=1: current=7. diff=2. Map={2:0}. diff found in Map! Return [prevMap.get(2), 1] -> [0, 1]"
  },
  edgeCases: [
    "Negative numbers present in the array (e.g. nums = [-3, 4, 3, 90], target = 0)",
    "Array contains duplicate elements (e.g. [3, 3], target = 6)",
    "Smallest possible input size of exactly 2 elements",
    "Large numbers that could cause standard integer bounds overflow"
  ],
  lineByLineExplanation: [
    "Line 1-2: We declare the helper map 'prevMap' to act as a lookback memory.",
    "Line 4: Start loop across 'nums' array from index 0 to length.",
    "Line 5: Find what number 'diff' is needed to pair with 'nums[i]' to reach target.",
    "Line 6-8: If 'diff' is in the map, we immediately return the pair of indices.",
    "Line 9: Otherwise, cache 'nums[i]' with index 'i' in the map."
  ]
};

// Skill file definition markdown content for user reference
const SKILL_MARKDOWN = `---
name: neetcode-helper
description: Codex skill for solving coding interview questions in a NeetCode-friendly style.
triggers:
  - patterns: ["neetcode", "leetcode", "interview question", "coding question"]
---
- **Problem Context**: Translates problem to plain English.
- **Optimized Logic**: Describes the strategy clearly.
- **Complexity Analysis**: Tables containing time and space constraints.
- **Clean Code**: High-fidelity, modern, vanilla JavaScript.
- **Steps & Explanations**: Staged numbered list and manual dry-run trace.
- **Edge Cases**: High priority interview considerations.`;

export default function App() {
  const [selectedPreset, setSelectedPreset] = useState<string>('two-sum');
  const [customPrompt, setCustomPrompt] = useState<string>(PRESET_PROBLEMS[0].prompt);
  const [solution, setSolution] = useState<SolutionData>(INITIAL_SOLUTION);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showSkillView, setShowSkillView] = useState<boolean>(false);
  const [latency, setLatency] = useState<number>(120);

  // Sync custom prompt when a preset is chosen
  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId);
    const preset = PRESET_PROBLEMS.find(p => p.id === presetId);
    if (preset) {
      setCustomPrompt(preset.prompt);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSolve = async () => {
    setLoading(true);
    setError(null);
    const startTime = Date.now();

    try {
      const response = await fetch('/api/solve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ question: customPrompt })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to solve problem.');
      }

      const data = await response.json();
      setSolution(data);
      const endTime = Date.now();
      setLatency(endTime - startTime);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while generating the solution.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-300 flex flex-col p-4 md:p-6 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-300" id="neetcode-helper-app">
      
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-slate-800/80 pb-4 gap-4" id="app-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center text-[#0B0E14] font-bold shadow-lg shadow-emerald-500/10 hover:scale-105 transition-transform">
            NC
          </div>
          <div>
            <h1 className="text-xl font-bold text-white leading-tight flex items-center gap-2">
              NeetCode Helper
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 font-mono">
                Codex Skill Active
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Codex Skill v1.2 • Optimized for interview-grade responses</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 items-center">
          <span className="px-2.5 py-1 bg-slate-800/80 border border-slate-700/60 rounded-md text-[10px] uppercase tracking-wider font-bold text-emerald-400">
            Trigger: coding_prompt
          </span>
          <span className="px-2.5 py-1 bg-slate-800/80 border border-slate-700/60 rounded-md text-[10px] uppercase tracking-wider font-bold text-blue-400">
            Language: JavaScript
          </span>
          <button 
            onClick={() => setShowSkillView(!showSkillView)} 
            className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-md border font-medium transition-colors ${
              showSkillView 
                ? 'bg-purple-900/30 border-purple-500/50 text-purple-300' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            id="btn-toggle-skill"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            {showSkillView ? "Hide Skill Spec" : "View Skill Spec"}
          </button>
        </div>
      </header>

      {/* Main Sandbox & Control Area */}
      <section className="mb-6 bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 md:p-5" id="control-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Input Interview Question
            </h2>
            <p className="text-xs text-slate-500">Select a standard NeetCode style preset, or paste a custom description below.</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_PROBLEMS.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePresetChange(p.id)}
                className={`px-3 py-1.5 text-xs rounded-md transition-all font-medium ${
                  selectedPreset === p.id && !showSkillView
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 border border-slate-800/50'
                }`}
                id={`btn-preset-${p.id}`}
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => {
                setSelectedPreset('custom');
                setCustomPrompt('');
              }}
              className={`px-3 py-1.5 text-xs rounded-md transition-all font-medium ${
                selectedPreset === 'custom'
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 border border-slate-800/50'
              }`}
              id="btn-preset-custom"
            >
              Custom Problem
            </button>
          </div>
        </div>

        {/* Input Text Area */}
        <div className="relative" id="prompt-input-container">
          <textarea
            className="w-full h-32 md:h-36 bg-[#07090E] border border-slate-800 hover:border-slate-700/80 focus:border-emerald-500/50 focus:outline-none rounded-lg p-3 text-xs font-mono leading-relaxed text-slate-300 resize-none transition-colors"
            placeholder="Paste your LeetCode or NeetCode style interview question here..."
            value={customPrompt}
            onChange={(e) => {
              setCustomPrompt(e.target.value);
              setSelectedPreset('custom');
            }}
            id="textarea-prompt"
          />
          <div className="absolute bottom-3 right-3 flex gap-2">
            <button
              onClick={handleSolve}
              disabled={loading || !customPrompt.trim()}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800/60 disabled:text-slate-600 disabled:cursor-not-allowed text-[#0B0E14] font-bold text-xs rounded-md transition-all shadow-md shadow-emerald-500/10"
              id="btn-solve"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Solving with Codex...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-[#0B0E14]" />
                  Execute Codex Skill
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-xs" id="alert-error">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold">Generation Error: </span>
              {error}
            </div>
          </div>
        )}
      </section>

      {/* Conditionally Show Codex Skill Specification */}
      {showSkillView && (
        <div className="mb-6 bg-purple-950/10 border border-purple-900/30 rounded-xl p-5" id="skill-spec-view">
          <div className="flex items-center gap-2 mb-3 text-purple-400">
            <FileCode2 className="w-4 h-4" />
            <h3 className="text-sm font-semibold text-slate-200">Codex Skill Rules Specification</h3>
          </div>
          <p className="text-xs text-slate-400 mb-3">
            This is the system instruction prompt loaded dynamically by Codex. It guarantees structured, reliable, and interview-aligned solutions.
          </p>
          <div className="bg-black/40 border border-purple-900/20 p-4 rounded-lg font-mono text-xs text-purple-300 leading-relaxed overflow-x-auto">
            {SKILL_MARKDOWN}
          </div>
        </div>
      )}

      {/* Main Bento Grid Area */}
      <main className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow relative" id="bento-grid-container">
        
        {loading && (
          <div className="absolute inset-0 bg-[#0B0E14]/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-800">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20"></div>
              <div className="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin"></div>
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-white">Applying NeetCode Codex Skill...</p>
              <p className="text-xs text-slate-500 mt-1">Analyzing problem constraints & generating optimized JS code</p>
            </div>
          </div>
        )}

        {/* 1. Problem Restatement */}
        <div className="col-span-1 md:col-span-4 bg-slate-900/30 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700/50 transition-colors flex flex-col" id="bento-cell-restatement">
          <div className="flex items-center gap-2 mb-2 text-emerald-400">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Problem Context</span>
          </div>
          <h3 className="text-xs font-semibold text-slate-100 mb-2">Restatement in Plain English</h3>
          <p className="text-xs leading-relaxed text-slate-400 italic bg-black/10 p-3 rounded-lg border border-slate-800/30 flex-grow">
            "{solution.plainEnglishRestatement || 'No solution loaded. Paste a question and execute the skill.'}"
          </p>
        </div>

        {/* 2. Optimized Approach */}
        <div className="col-span-1 md:col-span-5 bg-slate-900/30 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700/50 transition-colors flex flex-col" id="bento-cell-approach">
          <div className="flex items-center gap-2 mb-2 text-blue-400">
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Optimized Logic</span>
          </div>
          <h3 className="text-xs font-semibold text-slate-100 mb-2">{solution.optimizedApproachName || 'Brute Force Prevention'}</h3>
          <p className="text-xs leading-relaxed text-slate-400 bg-black/10 p-3 rounded-lg border border-slate-800/30 flex-grow">
            {solution.optimizedApproachDescription || 'Select an interview coding question above to see the optimal approach.'}
          </p>
        </div>

        {/* 3. Complexity */}
        <div className="col-span-1 md:col-span-3 bg-slate-900/30 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700/50 transition-colors flex flex-col justify-between" id="bento-cell-complexity">
          <div>
            <div className="flex items-center gap-2 mb-3 text-purple-400">
              <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest">Complexity Analysis</span>
            </div>
            <div className="space-y-3 bg-black/10 p-3 rounded-lg border border-slate-800/30">
              <div className="flex justify-between items-start border-b border-slate-800 pb-2">
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Time Complexity</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                    {solution.timeComplexity?.split('-')[1]?.trim() || 'Single scan through collection'}
                  </span>
                </div>
                <span className="text-sm font-mono text-white bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/40 font-bold">
                  {solution.timeComplexity?.split('-')[0]?.trim() || 'O(n)'}
                </span>
              </div>
              <div className="flex justify-between items-start pt-1">
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Space Complexity</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                    {solution.spaceComplexity?.split('-')[1]?.trim() || 'Auxiliary memory cache'}
                  </span>
                </div>
                <span className="text-sm font-mono text-white bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/40 font-bold">
                  {solution.spaceComplexity?.split('-')[0]?.trim() || 'O(n)'}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
            <div>
              <span className="text-[9px] text-slate-500 block mb-1 uppercase tracking-wider font-semibold">Optimization Pattern</span>
              <span className="text-[10px] font-medium px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">
                {solution.optimizationTag || 'Optimal scan'}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Clean JavaScript Code */}
        <div className="col-span-1 md:col-span-7 bg-[#0D1117] border border-slate-800/80 rounded-xl overflow-hidden flex flex-col hover:border-slate-700/50 transition-colors" id="bento-cell-code">
          <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-800/80 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] font-mono text-slate-400">solution.js</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => copyToClipboard(solution.cleanCode)}
                className="text-[10px] font-medium text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800/50 px-2 py-1 rounded hover:bg-slate-800 border border-slate-700/30 transition-colors"
                id="btn-copy-code"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy Code
                  </>
                )}
              </button>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
              </div>
            </div>
          </div>
          <div className="p-4 font-mono text-xs leading-relaxed overflow-x-auto max-h-96 flex-grow">
            <div className="text-blue-400/80 italic mb-3">// NeetCode Clean Solution - Guaranteed O(N) Complexity</div>
            <pre className="text-slate-200">
              <code>{solution.cleanCode || '// Run solver to see algorithm code'}</code>
            </pre>
          </div>
          
          {/* Line by line explanation integrated beautifully into code card */}
          {solution.lineByLineExplanation && solution.lineByLineExplanation.length > 0 && (
            <div className="border-t border-slate-800 bg-slate-900/30 p-3.5">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                <Info className="w-3.5 h-3.5 text-blue-400" />
                Line-by-Line Mechanics
              </div>
              <div className="grid grid-cols-1 gap-2">
                {solution.lineByLineExplanation.map((explanation, index) => (
                  <div key={index} className="flex gap-2 text-[11px] leading-relaxed text-slate-400">
                    <span className="text-blue-500 shrink-0 select-none">•</span>
                    <span>{explanation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 5. Step-by-Step Logic */}
        <div className="col-span-1 md:col-span-5 bg-slate-900/30 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700/50 transition-colors flex flex-col" id="bento-cell-steps">
          <div className="flex items-center gap-2 mb-3 text-orange-400">
            <div className="w-1.5 h-1.5 bg-orange-400 rounded-full"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Algorithm Steps</span>
          </div>
          <ul className="text-[11px] space-y-2.5 text-slate-400 flex-grow" id="list-steps">
            {solution.algorithmSteps && solution.algorithmSteps.length > 0 ? (
              solution.algorithmSteps.map((step, idx) => (
                <li key={idx} className="flex gap-2.5 items-start bg-black/10 p-2 rounded border border-slate-800/20">
                  <span className="text-slate-600 font-bold font-mono text-[10px] mt-0.5">0{idx + 1}</span>
                  <span className="leading-normal">{step}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-500 italic">No algorithm steps parsed.</li>
            )}
          </ul>
        </div>

        {/* 6. Edge Cases & Dry Run */}
        <div className="col-span-1 md:col-span-5 bg-slate-900/30 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700/50 transition-colors flex flex-col gap-4" id="bento-cell-dryrun">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">Dry Run Example</span>
            <div className="bg-black/40 border border-slate-800/50 p-3 rounded-lg text-[10px] font-mono leading-relaxed text-slate-300">
              <div className="text-emerald-400 mb-1 font-bold">Example Bound: {solution.dryRun?.example || 'nums: [2, 7, 11]'}</div>
              <div className="text-slate-400 whitespace-pre-line">{solution.dryRun?.steps || 'Trace of elements...'}</div>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-2 block">Interview Edge Cases</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] text-slate-400">
              {solution.edgeCases && solution.edgeCases.length > 0 ? (
                solution.edgeCases.map((edge, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 bg-black/15 p-2 rounded border border-slate-800/20">
                    <span className="text-red-500 font-bold select-none mt-0.5">•</span>
                    <span>{edge}</span>
                  </div>
                ))
              ) : (
                <div className="text-slate-500">None parsed.</div>
              )}
            </div>
          </div>
        </div>

      </main>

      {/* Status Bar */}
      <footer className="mt-6 pt-4 border-t border-slate-800/60 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 uppercase tracking-widest font-medium gap-3" id="app-footer">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1">
            <Cpu className="w-3 h-3 text-slate-600" />
            Mode: <strong className="text-emerald-400">Adaptive Solving</strong>
          </span>
          <span className="flex items-center gap-1">
            <Layers className="w-3 h-3 text-slate-600" />
            Sandbox Cache: <strong className="text-blue-400">Active</strong>
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-600" />
            Response Latency: <strong className="text-purple-400">{latency}ms</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Codex Agent Connected</span>
        </div>
      </footer>
    </div>
  );
}

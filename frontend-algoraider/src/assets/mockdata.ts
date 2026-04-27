import type { Message, QuizQuestion, Conversation } from "../types";

export const SAMPLE_MESSAGES: Message[] = [
  {
    id: 1,
    role: "user",
    content: "Can you explain how Merge Sort works step by step?",
    time: "10:42 AM",
  },
  {
    id: 2,
    role: "bot",
    content:
      "**Merge Sort** is a divide-and-conquer algorithm with O(n log n) time complexity.\n\nHere's how it works:\n\n1. **Divide** — Split the array in half recursively until each subarray has 1 element\n2. **Conquer** — Single elements are trivially sorted\n3. **Merge** — Combine two sorted subarrays into one sorted array\n\n```python\ndef merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)\n\ndef merge(left, right):\n    result = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i]); i += 1\n        else:\n            result.append(right[j]); j += 1\n    return result + left[i:] + right[j:]\n```\n\nWould you like me to walk through a visual example, or jump to the quiz?",
    time: "10:42 AM",
  image: "/mergesort.jpg"
  },
  
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: "What is the time complexity of Merge Sort?",
    options: ["O(n²)", "O(n log n)", "O(log n)", "O(n)"],
    answer: 1,
    explanation:
      "Merge Sort has O(n log n) in all cases because we always divide the array in half (log n levels) and merge at each level takes O(n).",
  },
  {
    q: "Merge Sort is a _____ algorithm.",
    options: ["Greedy", "Dynamic Programming", "Divide and Conquer", "Backtracking"],
    answer: 2,
    explanation:
      "Merge Sort follows the Divide and Conquer paradigm: it splits the problem into smaller subproblems, solves them recursively, then combines the results.",
  },
  {
    q: "What is the space complexity of Merge Sort?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
    answer: 2,
    explanation:
      "Merge Sort requires O(n) auxiliary space to hold the temporary arrays during the merge step.",
  },
];

export const CONVERSATIONS: Conversation[] = [
  { id: 1, title: "Merge Sort Deep Dive", time: "Today", active: true },
  { id: 2, title: "Binary Search Trees",  time: "Today" },
  { id: 3, title: "Dijkstra's Algorithm", time: "Yesterday" },
  { id: 4, title: "Dynamic Programming",  time: "Yesterday" },
  { id: 5, title: "Graph BFS vs DFS",     time: "Mon" },
];

export const SUGGESTED_PROMPTS = [
  "Explain Merge Sort",
  "Compare sorting algorithms",
  "Show me Dijkstra's",
  "Quiz me on BST",
];

export const CONTEXT_TAGS = [
  "Sorting Algorithms",
  "Time Complexity",
  "Python",
  "Divide & Conquer",
];


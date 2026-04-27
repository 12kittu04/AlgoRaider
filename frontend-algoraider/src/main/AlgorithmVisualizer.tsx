import { useState, useRef, useEffect, useCallback } from "react";
import './AlgorithmVisualizer.css';

// ── Types ──────────────────────────────────────────────
interface VizStep {
  arr: number[];
  hi: number[];
  pivot: number[];
  sorted: number[];
  subarray?: number[];
  type: string;
  desc: string;
  detail: string;
  code: string;
  badge: string;
  badgeCls: string;
  log: "compare" | "swap" | "sorted" | "merge" | "info";
}

interface AlgoDefinition {
  name: string;
  time: string;
  space: string;
  generate: (arr: number[]) => VizStep[];
}


// ── Algorithm Generators ──────────────────────────────
function genBubble(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ arr: [...a], hi: [j, j + 1], pivot: [], sorted: Array.from({ length: i }, (_, x) => n - 1 - x), type: "compare",
        desc: `Comparing <b>a[${j}] = ${a[j]}</b> with <b>a[${j + 1}] = ${a[j + 1]}</b>`,
        detail: a[j] > a[j + 1] ? `${a[j]} > ${a[j + 1]} → swap needed` : `${a[j]} ≤ ${a[j + 1]} → no swap needed`,
        code: `if a[${j}] > a[${j + 1}]:\n    swap(a[${j}], a[${j + 1}])`,
        badge: "COMPARE", badgeCls: "badge-compare", log: "compare" });
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push({ arr: [...a], hi: [j, j + 1], pivot: [], sorted: Array.from({ length: i }, (_, x) => n - 1 - x), type: "swap",
          desc: `Swapping <b>${a[j + 1]}</b> and <b>${a[j]}</b>`,
          detail: `Position ${j} ← ${a[j]}, Position ${j + 1} ← ${a[j + 1]}`,
          code: `a[${j}], a[${j + 1}] = a[${j + 1}], a[${j}]`,
          badge: "SWAP ↕", badgeCls: "badge-swap", log: "swap" });
      }
    }
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: i + 1 }, (_, x) => n - 1 - x), type: "sorted",
      desc: `Pass ${i + 1} complete — <b>${a[n - 1 - i]}</b> is in its final position`,
      detail: `Largest unsorted element bubbled to index ${n - 1 - i}`,
      code: `# a[${n - 1 - i}] = ${a[n - 1 - i]} is sorted ✓`,
      badge: "SORTED ✓", badgeCls: "badge-sorted", log: "sorted" });
  }
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: n }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Bubble Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genSelection(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({ arr: [...a], hi: [j, minIdx], pivot: [minIdx], sorted: Array.from({ length: i }, (_, x) => x), type: "compare",
        desc: `Finding min: <b>a[${j}]=${a[j]}</b> vs current min <b>a[${minIdx}]=${a[minIdx]}</b>`,
        detail: a[j] < a[minIdx] ? `${a[j]} < ${a[minIdx]} → new minimum at index ${j}` : `${a[j]} ≥ ${a[minIdx]} → minimum unchanged`,
        code: `if a[${j}] < a[min_idx]:\n    min_idx = ${j}`,
        badge: "COMPARE", badgeCls: "badge-compare", log: "compare" });
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      steps.push({ arr: [...a], hi: [i, minIdx], pivot: [], sorted: Array.from({ length: i }, (_, x) => x), type: "swap",
        desc: `Swapping minimum <b>${a[i]}</b> to position ${i}`,
        detail: `Min element placed at index ${i} (its final position)`,
        code: `a[${i}], a[${minIdx}] = a[${minIdx}], a[${i}]`,
        badge: "SWAP ↕", badgeCls: "badge-swap", log: "swap" });
    }
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: i + 1 }, (_, x) => x), type: "sorted",
      desc: `Position ${i} finalized with value <b>${a[i]}</b>`,
      detail: `Sorted section: [${a.slice(0, i + 1).join(", ")}]`,
      code: `# a[0..${i}] sorted ✓`,
      badge: "SORTED ✓", badgeCls: "badge-sorted", log: "sorted" });
  }
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: n }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Selection Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genInsertion(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 1; i < n; i++) {
    const key = a[i]; let j = i - 1;
    steps.push({ arr: [...a], hi: [i], pivot: [], sorted: Array.from({ length: i }, (_, x) => x), type: "info",
      desc: `Picking key = <b>${key}</b> at index ${i} to insert`,
      detail: `Sorted portion: [${a.slice(0, i).join(", ")}]`,
      code: `key = a[${i}]  # key = ${key}\nj = ${i - 1}`,
      badge: "INSERT", badgeCls: "badge-divide", log: "info" });
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      steps.push({ arr: [...a], hi: [j, j + 1], pivot: [], sorted: Array.from({ length: i }, (_, x) => x), type: "compare",
        desc: `<b>${a[j]}</b> > <b>${key}</b> → shifting ${a[j]} right`,
        detail: `Shifting ${a[j]} from index ${j} to ${j + 1}`,
        code: `a[${j + 1}] = a[${j}]  # shift right`,
        badge: "SHIFT", badgeCls: "badge-compare", log: "compare" });
      j--;
    }
    a[j + 1] = key;
    steps.push({ arr: [...a], hi: [j + 1], pivot: [], sorted: Array.from({ length: i + 1 }, (_, x) => x), type: "sorted",
      desc: `Inserted <b>${key}</b> at index ${j + 1}`,
      detail: `Sorted: [${a.slice(0, i + 1).join(", ")}]`,
      code: `a[${j + 1}] = ${key}  # inserted ✓`,
      badge: "INSERTED ✓", badgeCls: "badge-sorted", log: "sorted" });
  }
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: n }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Insertion Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genMerge(arr: number[]): VizStep[] {
  const steps: VizStep[] = [];
  function ms(a: number[], l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: [], subarray: [l, r], type: "divide",
      desc: `Dividing [${l}..${r}] at midpoint ${mid}`,
      detail: `Left: [${l}..${mid}]  Right: [${mid + 1}..${r}]`,
      code: `mid = (${l}+${r}) // 2  # mid = ${mid}\nmerge_sort(a, ${l}, ${mid})\nmerge_sort(a, ${mid + 1}, ${r})`,
      badge: "DIVIDE", badgeCls: "badge-divide", log: "info" });
    ms(a, l, mid); ms(a, mid + 1, r);
    const left = a.slice(l, mid + 1), right = a.slice(mid + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      steps.push({ arr: [...a], hi: [l + i, mid + 1 + j], pivot: [], sorted: [], subarray: [l, r], type: "compare",
        desc: `Merging [${l}..${r}]: <b>${left[i]}</b> vs <b>${right[j]}</b>`,
        detail: left[i] <= right[j] ? `${left[i]} ≤ ${right[j]} → take from left` : `${left[i]} > ${right[j]} → take from right`,
        code: `if left[${i}] <= right[${j}]:\n    result.append(${left[i]})\nelse:\n    result.append(${right[j]})`,
        badge: "MERGE", badgeCls: "badge-merge", log: "merge" });
      if (left[i] <= right[j]) a[k++] = left[i++]; else a[k++] = right[j++];
    }
    while (i < left.length) a[k++] = left[i++];
    while (j < right.length) a[k++] = right[j++];
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: [], subarray: [l, r], type: "merged",
      desc: `[${l}..${r}] merged: <b>[${a.slice(l, r + 1).join(", ")}]</b>`,
      detail: `Positions ${l}–${r} are now sorted`,
      code: `# [${a.slice(l, r + 1).join(", ")}] merged ✓`,
      badge: "MERGED ✓", badgeCls: "badge-merge", log: "merge" });
  }
  const a = [...arr]; ms(a, 0, a.length - 1);
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: a.length }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Merge Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genQuick(arr: number[]): VizStep[] {
  const steps: VizStep[] = [];
  function qs(a: number[], low: number, high: number) {
    if (low >= high) return;
    const pivotVal = a[high];
    steps.push({ arr: [...a], hi: [], pivot: [high], sorted: [], subarray: [low, high], type: "pivot",
      desc: `Pivot = <b>${pivotVal}</b> at index ${high}`,
      detail: `Partitioning [${low}..${high}] around ${pivotVal}`,
      code: `pivot = a[${high}]  # ${pivotVal}\ni = ${low} - 1`,
      badge: "PIVOT", badgeCls: "badge-pivot", log: "info" });
    let i = low - 1;
    for (let j = low; j < high; j++) {
      steps.push({ arr: [...a], hi: [j], pivot: [high], sorted: [], subarray: [low, high], type: "compare",
        desc: `Comparing <b>a[${j}]=${a[j]}</b> with pivot <b>${pivotVal}</b>`,
        detail: a[j] <= pivotVal ? `${a[j]} ≤ ${pivotVal} → move to left partition` : `${a[j]} > ${pivotVal} → stays in right`,
        code: `if a[${j}] <= pivot:\n    i++\n    swap(a[i], a[${j}])`,
        badge: "COMPARE", badgeCls: "badge-compare", log: "compare" });
      if (a[j] <= pivotVal) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          steps.push({ arr: [...a], hi: [i, j], pivot: [high], sorted: [], subarray: [low, high], type: "swap",
            desc: `Swap a[${i}]=${a[i]} ↔ a[${j}]=${a[j]}`,
            detail: `${a[i]} moved to left partition`,
            code: `a[${i}], a[${j}] = a[${j}], a[${i}]`,
            badge: "SWAP ↕", badgeCls: "badge-swap", log: "swap" });
        }
      }
    }
    [a[i + 1], a[high]] = [a[high], a[i + 1]];
    const pi = i + 1;
    steps.push({ arr: [...a], hi: [pi], pivot: [], sorted: [pi], subarray: [low, high], type: "sorted",
      desc: `Pivot <b>${a[pi]}</b> placed at final position ${pi}`,
      detail: `All left ≤ ${a[pi]}, all right > ${a[pi]}`,
      code: `# pivot ${a[pi]} at index ${pi} ✓`,
      bad

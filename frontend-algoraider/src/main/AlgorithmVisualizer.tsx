import { useState, useRef, useEffect, useCallback } from "react";
import "./AlgorithmVisualizer_v2.css";

// ─────────────────────────────────────────────────────────
//  TYPES
// ─────────────────────────────────────────────────────────
type VizCategory = "sorting" | "bst" | "graph" | "ds" | "uf";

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
  name: string; category: VizCategory; time: string; space: string; emoji: string;
  generate: (arr: number[]) => VizStep[];
}
interface BSTNode { val: number; left: BSTNode | null; right: BSTNode | null; id: number; }
interface BSTStep {
  nodes: { id: number; val: number; x: number; y: number; state: "default"|"active"|"found"|"inserted" }[];
  edges: { x1: number; y1: number; x2: number; y2: number }[];
  desc: string; detail: string; code: string; badge: string; badgeCls: string;
}
interface GraphNode { id: number; x: number; y: number; label: string; }
interface GraphEdge { from: number; to: number; weight?: number; }
interface GraphStep {
  visited: number[]; queue: number[]; active: number[];
  desc: string; detail: string; code: string; badge: string; badgeCls: string;
}
interface DSItem { val: number | string; state: "default"|"active"|"pushing"|"popping"; }
interface DSStep {
  items: DSItem[]; pointers?: { name: string; idx: number }[];
  desc: string; detail: string; code: string; badge: string; badgeCls: string;
}
interface UFStep {
  parent: number[]; rank: number[]; highlighted: number[];
  desc: string; detail: string; code: string; badge: string; badgeCls: string;
}
export interface AlgorithmVisualizerProps {
  onClose: () => void;
  defaultAlgo?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

// ─────────────────────────────────────────────────────────
//  SORTING GENERATORS
// ─────────────────────────────────────────────────────────
function genBubble(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ arr:[...a], hi:[j,j+1], pivot:[], sorted:Array.from({length:i},(_,x)=>n-1-x),
        type:"compare", desc:`Comparing <b>a[${j}]=${a[j]}</b> with <b>a[${j+1}]=${a[j+1]}</b>`,
        detail:a[j]>a[j+1]?`${a[j]} > ${a[j+1]} → swap`:`${a[j]} ≤ ${a[j+1]} → no swap`,
        code:`if a[${j}] > a[${j+1}]:\n    swap(...)`,
        badge:"COMPARE", badgeCls:"badge-compare", log:"compare" });
      if (a[j] > a[j+1]) {
        [a[j],a[j+1]] = [a[j+1],a[j]];
        steps.push({ arr:[...a], hi:[j,j+1], pivot:[], sorted:Array.from({length:i},(_,x)=>n-1-x),
          type:"swap", desc:`Swapping <b>${a[j+1]}</b> and <b>${a[j]}</b>`,
          detail:`Pos ${j} ← ${a[j]}, Pos ${j+1} ← ${a[j+1]}`,
          code:`a[${j}], a[${j+1}] = a[${j+1}], a[${j}]`,
          badge:"SWAP ↕", badgeCls:"badge-swap", log:"swap" });
      }
    }
    steps.push({ arr:[...a], hi:[], pivot:[], sorted:Array.from({length:i+1},(_,x)=>n-1-x),
      type:"sorted", desc:`Pass ${i+1} done — <b>${a[n-1-i]}</b> in final position`,
      detail:`Bubbled to index ${n-1-i}`, code:`# a[${n-1-i}] sorted ✓`,
      badge:"SORTED ✓", badgeCls:"badge-sorted", log:"sorted" });
  }
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:a.map((_,i)=>i), type:"done",
    desc:"<b>Array fully sorted!</b> Bubble Sort complete.",
    detail:`Final: [${a.join(", ")}]`, code:`# [${a.join(", ")}] ✓`,
    badge:"DONE ✓", badgeCls:"badge-sorted", log:"sorted" });
  return steps;
}

function genSelection(arr: number[]): VizStep[] {
  const a=[...arr], steps:VizStep[]=[], n=a.length;
  for (let i=0; i<n-1; i++) {
    let minIdx=i;
    for (let j=i+1; j<n; j++) {
      steps.push({ arr:[...a], hi:[j,minIdx], pivot:[minIdx], sorted:Array.from({length:i},(_,x)=>x),
        type:"compare", desc:`Finding min: <b>a[${j}]=${a[j]}</b> vs current min <b>a[${minIdx}]=${a[minIdx]}</b>`,
        detail:a[j]<a[minIdx]?`New min at ${j}`:`Min unchanged`,
        code:`if a[${j}] < a[min_idx]: min_idx=${j}`,
        badge:"COMPARE", badgeCls:"badge-compare", log:"compare" });
      if (a[j]<a[minIdx]) minIdx=j;
    }
    if (minIdx!==i) {
      [a[i],a[minIdx]]=[a[minIdx],a[i]];
      steps.push({ arr:[...a], hi:[i,minIdx], pivot:[], sorted:Array.from({length:i},(_,x)=>x),
        type:"swap", desc:`Swapping min <b>${a[i]}</b> to position ${i}`,
        detail:`Min at final position ${i}`,
        code:`a[${i}], a[${minIdx}] = a[${minIdx}], a[${i}]`,
        badge:"SWAP ↕", badgeCls:"badge-swap", log:"swap" });
    }
    steps.push({ arr:[...a], hi:[], pivot:[], sorted:Array.from({length:i+1},(_,x)=>x),
      type:"sorted", desc:`Position ${i} final: <b>${a[i]}</b>`,
      detail:`Sorted: [${a.slice(0,i+1).join(", ")}]`,
      code:`# a[0..${i}] sorted ✓`, badge:"SORTED ✓", badgeCls:"badge-sorted", log:"sorted" });
  }
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:a.map((_,i)=>i), type:"done",
    desc:"<b>Array fully sorted!</b> Selection Sort complete.",
    detail:`Final: [${a.join(", ")}]`, code:`# ✓`, badge:"DONE ✓", badgeCls:"badge-sorted", log:"sorted" });
  return steps;
}

function genInsertion(arr: number[]): VizStep[] {
  const a=[...arr], steps:VizStep[]=[], n=a.length;
  for (let i=1; i<n; i++) {
    const key=a[i]; let j=i-1;
    steps.push({ arr:[...a], hi:[i], pivot:[], sorted:Array.from({length:i},(_,x)=>x),
      type:"info", desc:`Key = <b>${key}</b> at index ${i}`,
      detail:`Sorted so far: [${a.slice(0,i).join(", ")}]`,
      code:`key = a[${i}]  # ${key}`, badge:"INSERT", badgeCls:"badge-divide", log:"info" });
    while (j>=0 && a[j]>key) {
      a[j+1]=a[j];
      steps.push({ arr:[...a], hi:[j,j+1], pivot:[], sorted:Array.from({length:i},(_,x)=>x),
        type:"compare", desc:`<b>${a[j]}</b> > <b>${key}</b> → shifting right`,
        detail:`Shift from index ${j} to ${j+1}`,
        code:`a[${j+1}] = a[${j}]`, badge:"SHIFT →", badgeCls:"badge-compare", log:"compare" });
      j--;
    }
    a[j+1]=key;
    steps.push({ arr:[...a], hi:[j+1], pivot:[], sorted:Array.from({length:i+1},(_,x)=>x),
      type:"sorted", desc:`Inserted <b>${key}</b> at index ${j+1}`,
      detail:`Sorted: [${a.slice(0,i+1).join(", ")}]`,
      code:`a[${j+1}] = ${key}  # ✓`, badge:"INSERTED ✓", badgeCls:"badge-sorted", log:"sorted" });
  }
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:a.map((_,i)=>i), type:"done",
    desc:"<b>Array fully sorted!</b> Insertion Sort complete.",
    detail:`Final: [${a.join(", ")}]`, code:`# ✓`, badge:"DONE ✓", badgeCls:"badge-sorted", log:"sorted" });
  return steps;
}

function genMerge(arr: number[]): VizStep[] {
  const steps:VizStep[]=[];
  function ms(a:number[], l:number, r:number) {
    if (l>=r) return;
    const mid=Math.floor((l+r)/2);
    steps.push({ arr:[...a], hi:[], pivot:[], sorted:[], subarray:[l,r], type:"divide",
      desc:`Dividing [${l}..${r}] at mid=${mid}`,
      detail:`Left:[${l}..${mid}]  Right:[${mid+1}..${r}]`,
      code:`mid=(${l}+${r})//2  # ${mid}`, badge:"DIVIDE", badgeCls:"badge-divide", log:"info" });
    ms(a,l,mid); ms(a,mid+1,r);
    const left=a.slice(l,mid+1), right=a.slice(mid+1,r+1);
    let i=0, j=0, k=l;
    while (i<left.length && j<right.length) {
      steps.push({ arr:[...a], hi:[l+i,mid+1+j], pivot:[], sorted:[], subarray:[l,r], type:"compare",
        desc:`Merge [${l}..${r}]: <b>${left[i]}</b> vs <b>${right[j]}</b>`,
        detail:left[i]<=right[j]?`${left[i]} ≤ ${right[j]} → take left`:`${left[i]} > ${right[j]} → take right`,
        code:`result.append(${left[i]<=right[j]?left[i]:right[j]})`,
        badge:"MERGE", badgeCls:"badge-merge", log:"merge" });
      if (left[i]<=right[j]) a[k++]=left[i++]; else a[k++]=right[j++];
    }
    while (i<left.length) a[k++]=left[i++];
    while (j<right.length) a[k++]=right[j++];
    steps.push({ arr:[...a], hi:[], pivot:[], sorted:[], subarray:[l,r], type:"merged",
      desc:`[${l}..${r}] merged: <b>[${a.slice(l,r+1).join(", ")}]</b>`,
      detail:`Positions ${l}–${r} sorted`, code:`# merged ✓`,
      badge:"MERGED ✓", badgeCls:"badge-merge", log:"merge" });
  }
  const a=[...arr]; ms(a,0,a.length-1);
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:a.map((_,i)=>i), type:"done",
    desc:"<b>Array fully sorted!</b> Merge Sort complete.",
    detail:`Final: [${a.join(", ")}]`, code:`# ✓`, badge:"DONE ✓", badgeCls:"badge-sorted", log:"sorted" });
  return steps;
}

function genQuick(arr: number[]): VizStep[] {
  const steps:VizStep[]=[];
  function qs(a:number[], lo:number, hi:number) {
    if (lo>=hi) return;
    const pv=a[hi];
    steps.push({ arr:[...a], hi:[], pivot:[hi], sorted:[], subarray:[lo,hi], type:"pivot",
      desc:`Pivot = <b>${pv}</b> at index ${hi}`,
      detail:`Partitioning [${lo}..${hi}]`,
      code:`pivot = a[${hi}]  # ${pv}`, badge:"PIVOT", badgeCls:"badge-pivot", log:"info" });
    let i=lo-1;
    for (let j=lo; j<hi; j++) {
      steps.push({ arr:[...a], hi:[j], pivot:[hi], sorted:[], subarray:[lo,hi], type:"compare",
        desc:`<b>a[${j}]=${a[j]}</b> vs pivot <b>${pv}</b>`,
        detail:a[j]<=pv?`${a[j]} ≤ ${pv} → left`:`${a[j]} > ${pv} → right`,
        code:`if a[${j}] <= pivot: i++`, badge:"COMPARE", badgeCls:"badge-compare", log:"compare" });
      if (a[j]<=pv) {
        i++;
        if (i!==j) {
          [a[i],a[j]]=[a[j],a[i]];
          steps.push({ arr:[...a], hi:[i,j], pivot:[hi], sorted:[], subarray:[lo,hi], type:"swap",
            desc:`Swap a[${i}]=${a[i]} ↔ a[${j}]=${a[j]}`,
            detail:`${a[i]} to left partition`,
            code:`a[${i}], a[${j}] = a[${j}], a[${i}]`,
            badge:"SWAP ↕", badgeCls:"badge-swap", log:"swap" });
        }
      }
    }
    [a[i+1],a[hi]]=[a[hi],a[i+1]];
    const pi=i+1;
    steps.push({ arr:[...a], hi:[pi], pivot:[], sorted:[pi], subarray:[lo,hi], type:"sorted",
      desc:`Pivot <b>${a[pi]}</b> at final position ${pi}`,
      detail:`Left ≤ ${a[pi]}, Right > ${a[pi]}`,
      code:`# pivot ${a[pi]} at ${pi} ✓`, badge:"PIVOT PLACED ✓", badgeCls:"badge-sorted", log:"sorted" });
    qs(a,lo,pi-1); qs(a,pi+1,hi);
  }
  const a=[...arr]; qs(a,0,a.length-1);
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:a.map((_,i)=>i), type:"done",
    desc:"<b>Array fully sorted!</b> Quick Sort complete.",
    detail:`Final: [${a.join(", ")}]`, code:`# ✓`, badge:"DONE ✓", badgeCls:"badge-sorted", log:"sorted" });
  return steps;
}

function genHeap(arr: number[]): VizStep[] {
  const a=[...arr], steps:VizStep[]=[], n=a.length;
  const sortedList:number[]=[];
  function heapify(size:number, i:number) {
    let largest=i, l=2*i+1, r=2*i+2;
    steps.push({ arr:[...a], hi:[i,l,r].filter(x=>x<size), pivot:[i], sorted:[...sortedList], type:"compare",
      desc:`Heapify i=${i}: parent=${a[i]}, L=${l<size?a[l]:"—"}, R=${r<size?a[r]:"—"}`,
      detail:`Finding max among parent and children`,
      code:`largest = max(parent, left, right)`, badge:"HEAPIFY", badgeCls:"badge-pivot", log:"compare" });
    if (l<size && a[l]>a[largest]) largest=l;
    if (r<size && a[r]>a[largest]) largest=r;
    if (largest!==i) {
      [a[i],a[largest]]=[a[largest],a[i]];
      steps.push({ arr:[...a], hi:[i,largest], pivot:[], sorted:[...sortedList], type:"swap",
        desc:`Swap a[${i}]=${a[i]} ↔ a[${largest}]=${a[largest]}`,
        detail:`Restoring max-heap`,
        code:`a[${i}], a[${largest}] = a[${largest}], a[${i}]`,
        badge:"SWAP ↕", badgeCls:"badge-swap", log:"swap" });
      heapify(size, largest);
    }
  }
  for (let i=Math.floor(n/2)-1; i>=0; i--) heapify(n,i);
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:[], type:"info",
    desc:"<b>Max-heap built!</b> Starting extraction.",
    detail:`Heap: [${a.join(", ")}]`, code:`# heap built`, badge:"HEAP BUILT", badgeCls:"badge-divide", log:"info" });
  for (let i=n-1; i>0; i--) {
    [a[0],a[i]]=[a[i],a[0]]; sortedList.push(i);
    steps.push({ arr:[...a], hi:[0,i], pivot:[], sorted:[...sortedList], type:"swap",
      desc:`Extract max <b>${a[i]}</b> → position ${i}`,
      detail:`Swap root with last unsorted`,
      code:`a[0], a[${i}] = a[${i}], a[0]`, badge:"EXTRACT ↓", badgeCls:"badge-swap", log:"swap" });
    heapify(i,0);
  }
  sortedList.push(0);
  steps.push({ arr:[...a], hi:[], pivot:[], sorted:a.map((_,i)=>i), type:"done",
    desc:"<b>Heap Sort complete!</b>",
    detail:`Final: [${a.join(", ")}]`, code:`# ✓`, badge:"DONE ✓", badgeCls:"badge-sorted", log:"sorted" });
  return steps;
}

// ─────────────────────────────────────────────────────────
//  ALGO REGISTRY
// ─────────────────────────────────────────────────────────
const ALGOS: Record<string, AlgoDefinition> = {
  bubble:    { name:"Bubble Sort",    category:"sorting", time:"O(n²)",       space:"O(1)",     emoji:"🫧", generate:genBubble },
  selection: { name:"Selection Sort", category:"sorting", time:"O(n²)",       space:"O(1)",     emoji:"🎯", generate:genSelection },
  insertion: { name:"Insertion Sort", category:"sorting", time:"O(n²)",       space:"O(1)",     emoji:"🃏", generate:genInsertion },
  merge:     { name:"Merge Sort",     category:"sorting", time:"O(n log n)",  space:"O(n)",     emoji:"🔀", generate:genMerge },
  quick:     { name:"Quick Sort",     category:"sorting", time:"O(n log n)",  space:"O(log n)", emoji:"⚡", generate:genQuick },
  heap:      { name:"Heap Sort",      category:"sorting", time:"O(n log n)",  space:"O(1)",     emoji:"🏔️", generate:genHeap },
};

// ─────────────────────────────────────────────────────────
//  BST ENGINE
// ─────────────────────────────────────────────────────────
let _bstId = 0;
function buildEdges(root: BSTNode | null): BSTStep["edges"] {
  const edges: BSTStep["edges"] = [];
  function pos(n: BSTNode | null, x: number, y: number, spread: number) {
    if (!n) return;
    if (n.left)  { edges.push({x1:x,y1:y,x2:x-spread,y2:y+64}); pos(n.left, x-spread,y+64,spread/2); }
    if (n.right) { edges.push({x1:x,y1:y,x2:x+spread,y2:y+64}); pos(n.right,x+spread,y+64,spread/2); }
  }
  pos(root,280,44,120); return edges;
}
function layoutBST(root: BSTNode | null): BSTStep["nodes"] {
  const nodes: BSTStep["nodes"] = [];
  function walk(n: BSTNode | null, x: number, y: number, spread: number) {
    if (!n) return;
    nodes.push({id:n.id,val:n.val,x,y,state:"default"});
    walk(n.left, x-spread,y+64,spread/2);
    walk(n.right,x+spread,y+64,spread/2);
  }
  walk(root,280,44,120); return nodes;
}
function bstInsertSteps(root: BSTNode | null, val: number, steps: BSTStep[]): BSTNode {
  function ins(node: BSTNode | null): BSTNode {
    if (!node) {
      const n: BSTNode = {val,left:null,right:null,id:_bstId++};
      steps.push({ nodes:layoutBST(root), edges:buildEdges(root),
        desc:`Inserting <b>${val}</b> — empty spot, creating node`,
        detail:`New leaf node: ${val}`, code:`node = BSTNode(${val})`,
        badge:"INSERT ✓", badgeCls:"badge-sorted" });
      return n;
    }
    steps.push({ nodes:layoutBST(root), edges:buildEdges(root),
      desc:`At <b>${node.val}</b>: ${val} ${val<node.val?"<":"≥"} ${node.val} → go ${val<node.val?"left ←":"right →"}`,
      detail:`Traversing to insertion point`,
      code:`if ${val} < ${node.val}: go left\nelse: go right`,
      badge:"TRAVERSE", badgeCls:"badge-compare" });
    if (val<node.val) node.left=ins(node.left);
    else node.right=ins(node.right);
    return node;
  }
  return ins(root);
}

// ─────────────────────────────────────────────────────────
//  GRAPH ENGINE
// ─────────────────────────────────────────────────────────
const GRAPH_NODES: GraphNode[] = [
  {id:0,x:200,y:50, label:"A"},{id:1,x:80, y:160,label:"B"},
  {id:2,x:320,y:160,label:"C"},{id:3,x:20, y:280,label:"D"},
  {id:4,x:155,y:280,label:"E"},{id:5,x:270,y:280,label:"F"},
  {id:6,x:390,y:280,label:"G"},
];
const GRAPH_EDGES: GraphEdge[] = [
  {from:0,to:1,weight:4},{from:0,to:2,weight:2},
  {from:1,to:3,weight:5},{from:1,to:4,weight:1},
  {from:2,to:5,weight:8},{from:2,to:6,weight:7},
  {from:4,to:5,weight:3},
];
function buildAdj(n:number, edges:GraphEdge[]) {
  const adj:number[][]=Array.from({length:n},()=>[]);
  edges.forEach(e=>{adj[e.from].push(e.to);adj[e.to].push(e.from);}); return adj;
}
function genBFS(start=0): GraphStep[] {
  const adj=buildAdj(GRAPH_NODES.length,GRAPH_EDGES), steps:GraphStep[]=[];
  const visited=new Set<number>([start]), queue=[start];
  steps.push({visited:[start],queue:[start],active:[start],
    desc:`BFS start from <b>${GRAPH_NODES[start].label}</b>`,
    detail:`Init queue with start node`, code:`queue=deque([${GRAPH_NODES[start].label}])`,
    badge:"START",badgeCls:"badge-divide"});
  while (queue.length) {
    const cur=queue.shift()!;
    steps.push({visited:[...visited],queue:[...queue],active:[cur],
      desc:`Dequeue and process <b>${GRAPH_NODES[cur].label}</b>`,
      detail:`Neighbors: ${adj[cur].map(n=>GRAPH_NODES[n].label).join(", ")||"none"}`,
      code:`cur=queue.popleft()  # ${GRAPH_NODES[cur].label}`,
      badge:"VISIT",badgeCls:"badge-compare"});
    for (const nb of adj[cur]) {
      if (!visited.has(nb)) {
        visited.add(nb); queue.push(nb);
        steps.push({visited:[...visited],queue:[...queue],active:[cur,nb],
          desc:`Enqueue <b>${GRAPH_NODES[nb].label}</b>`,
          detail:`${GRAPH_NODES[nb].label} unvisited → add to queue`,
          code:`queue.append(${GRAPH_NODES[nb].label})`,
          badge:"ENQUEUE",badgeCls:"badge-merge"});
      }
    }
  }
  steps.push({visited:[...visited],queue:[],active:[],
    desc:"<b>BFS complete!</b>",
    detail:`Order: ${[...visited].map(i=>GRAPH_NODES[i].label).join(" → ")}`,
    code:`# BFS complete ✓`,badge:"DONE ✓",badgeCls:"badge-sorted"});
  return steps;
}
function genDFS(start=0): GraphStep[] {
  const adj=buildAdj(GRAPH_NODES.length,GRAPH_EDGES), steps:GraphStep[]=[];
  const visited=new Set<number>(), stack:number[]=[];
  function dfs(u:number) {
    visited.add(u); stack.push(u);
    steps.push({visited:[...visited],queue:[...stack],active:[u],
      desc:`DFS visiting <b>${GRAPH_NODES[u].label}</b>`,
      detail:`Stack depth: ${stack.length}`,
      code:`dfs(${GRAPH_NODES[u].label})`,badge:"VISIT",badgeCls:"badge-compare"});
    for (const nb of adj[u]) {
      if (!visited.has(nb)) {
        steps.push({visited:[...visited],queue:[...stack],active:[u,nb],
          desc:`Edge <b>${GRAPH_NODES[u].label}→${GRAPH_NODES[nb].label}</b>`,
          detail:`${GRAPH_NODES[nb].label} unvisited → recurse`,
          code:`dfs(${GRAPH_NODES[nb].label})`,badge:"EXPLORE",badgeCls:"badge-merge"});
        dfs(nb);
      }
    }
    stack.pop();
  }
  dfs(start);
  steps.push({visited:[...visited],queue:[],active:[],
    desc:"<b>DFS complete!</b>",
    detail:`Order: ${[...visited].map(i=>GRAPH_NODES[i].label).join(" → ")}`,
    code:`# DFS complete ✓`,badge:"DONE ✓",badgeCls:"badge-sorted"});
  return steps;
}
function genDijkstra(start=0): GraphStep[] {
  const n=GRAPH_NODES.length, dist=Array(n).fill(Infinity), visited=new Set<number>();
  dist[start]=0;
  const steps:GraphStep[]=[];
  steps.push({visited:[],queue:[start],active:[start],
    desc:`Dijkstra from <b>${GRAPH_NODES[start].label}</b>`,
    detail:`dist[source]=0, all others=∞`,
    code:`dist=[∞]*${n}; dist[${start}]=0`,badge:"START",badgeCls:"badge-divide"});
  for (let iter=0; iter<n; iter++) {
    let u=-1;
    for (let i=0; i<n; i++) if (!visited.has(i)&&(u===-1||dist[i]<dist[u])) u=i;
    if (u===-1||dist[u]===Infinity) break;
    visited.add(u);
    steps.push({visited:[...visited],queue:[],active:[u],
      desc:`Pick nearest: <b>${GRAPH_NODES[u].label}</b> (dist=${dist[u]})`,
      detail:`Relax neighbors of ${GRAPH_NODES[u].label}`,
      code:`u=min_dist()  # ${GRAPH_NODES[u].label}`,badge:"SELECT",badgeCls:"badge-pivot"});
    for (const e of GRAPH_EDGES.filter(e=>e.from===u||e.to===u)) {
      const v=e.from===u?e.to:e.from, w=e.weight??1;
      if (dist[u]+w<dist[v]) {
        dist[v]=dist[u]+w;
        steps.push({visited:[...visited],queue:[v],active:[u,v],
          desc:`Relax <b>${GRAPH_NODES[u].label}→${GRAPH_NODES[v].label}</b>: dist=${dist[v]}`,
          detail:`${dist[u]}+${w}=${dist[v]} (better path!)`,
          code:`dist[${GRAPH_NODES[v].label}]=${dist[v]}`,badge:"RELAX",badgeCls:"badge-merge"});
      }
    }
  }
  steps.push({visited:[...visited],queue:[],active:[],
    desc:"<b>Dijkstra complete!</b>",
    detail:`Distances: ${GRAPH_NODES.map((nd,i)=>`${nd.label}=${dist[i]===Infinity?"∞":dist[i]}`).join(", ")}`,
    code:`# shortest paths ✓`,badge:"DONE ✓",badgeCls:"badge-sorted"});
  return steps;
}

// ─────────────────────────────────────────────────────────
//  UNION-FIND ENGINE
// ─────────────────────────────────────────────────────────
function genUnionFind(): UFStep[] {
  const N=8, parent=Array.from({length:N},(_,i)=>i), rank=Array(N).fill(0), steps:UFStep[]=[];
  function find(x:number):number { if(parent[x]!==x) parent[x]=find(parent[x]); return parent[x]; }
  function union(x:number,y:number) {
    const rx=find(x),ry=find(y);
    steps.push({parent:[...parent],rank:[...rank],highlighted:[x,y],
      desc:`Union(${x},${y}): root(${x})=${rx}, root(${y})=${ry}`,
      detail:rx===ry?`Same component — skip`:`Merging sets`,
      code:`find(${x})=${rx}, find(${y})=${ry}`,
      badge:rx===ry?"SAME SET":"UNION",badgeCls:rx===ry?"badge-info":"badge-merge"});
    if (rx===ry) return;
    if (rank[rx]<rank[ry]) parent[rx]=ry;
    else if (rank[rx]>rank[ry]) parent[ry]=rx;
    else { parent[ry]=rx; rank[rx]++; }
    steps.push({parent:[...parent],rank:[...rank],highlighted:[rx,ry],
      desc:`Merged: <b>${x}</b> and <b>${y}</b> same component`,
      detail:`Parent: [${parent.join(", ")}]`,
      code:`parent updated`,badge:"MERGED ✓",badgeCls:"badge-sorted"});
  }
  steps.push({parent:[...parent],rank:[...rank],highlighted:[],
    desc:"Union-Find initialized: 8 singleton sets",
    detail:"Each node is its own root",
    code:`parent=[0..7]\nrank=[0..0]`,badge:"INIT",badgeCls:"badge-divide"});
  [[0,1],[2,3],[4,5],[6,7],[0,2],[4,6],[0,4]].forEach(([a,b])=>union(a,b));
  return steps;
}

// ─────────────────────────────────────────────────────────
//  DATA STRUCTURE ENGINES
// ─────────────────────────────────────────────────────────
function genStack(): DSStep[] {
  const stack:number[]=[],steps:DSStep[]=[];
  const ops=[{op:"push",val:10},{op:"push",val:25},{op:"push",val:7},{op:"push",val:42},{op:"pop"},{op:"push",val:18},{op:"pop"},{op:"pop"}];
  steps.push({items:[],desc:"Stack initialized — empty LIFO",detail:"Last In, First Out",code:`stack=[]`,badge:"INIT",badgeCls:"badge-divide"});
  for (const op of ops) {
    if (op.op==="push"&&op.val!=null) {
      stack.push(op.val);
      steps.push({items:stack.map((v,i)=>({val:v,state:i===stack.length-1?"pushing" as const:"default" as const})),
        desc:`Push <b>${op.val}</b> onto top`,detail:`Size: ${stack.length}`,
        code:`stack.push(${op.val})`,badge:"PUSH ↑",badgeCls:"badge-merge"});
    } else if (op.op==="pop"&&stack.length>0) {
      const top=stack[stack.length-1];
      steps.push({items:stack.map((v,i)=>({val:v,state:i===stack.length-1?"popping" as const:"default" as const})),
        desc:`Pop <b>${top}</b> from top`,detail:`Size after: ${stack.length-1}`,
        code:`top=stack.pop()  # ${top}`,badge:"POP ↓",badgeCls:"badge-swap"});
      stack.pop();
    }
  }
  return steps;
}
function genQueue(): DSStep[] {
  const queue:number[]=[],steps:DSStep[]=[];
  const ops=[{op:"enq",val:5},{op:"enq",val:12},{op:"enq",val:8},{op:"deq"},{op:"enq",val:20},{op:"deq"},{op:"enq",val:3},{op:"deq"}];
  steps.push({items:[],desc:"Queue initialized — empty FIFO",detail:"First In, First Out",code:`queue=deque()`,badge:"INIT",badgeCls:"badge-divide"});
  for (const op of ops) {
    if (op.op==="enq"&&op.val!=null) {
      queue.push(op.val);
      steps.push({items:queue.map((v,i)=>({val:v,state:i===queue.length-1?"pushing" as const:"default" as const})),
        desc:`Enqueue <b>${op.val}</b> to rear`,detail:`[${queue.join(" → ")}]`,
        code:`queue.append(${op.val})`,badge:"ENQUEUE →",badgeCls:"badge-merge"});
    } else if (op.op==="deq"&&queue.length>0) {
      const front=queue[0];
      steps.push({items:queue.map((v,i)=>({val:v,state:i===0?"popping" as const:"default" as const})),
        desc:`Dequeue <b>${front}</b> from front`,detail:`After: [${queue.slice(1).join(" → ")}]`,
        code:`val=queue.popleft()  # ${front}`,badge:"DEQUEUE ←",badgeCls:"badge-swap"});
      queue.shift();
    }
  }
  return steps;
}
function genLinkedList(): DSStep[] {
  const list:number[]=[],steps:DSStep[]=[];
  const ops=[{op:"append",val:1},{op:"append",val:2},{op:"append",val:3},{op:"prepend",val:0},{op:"delete",val:2},{op:"append",val:4}];
  steps.push({items:[],pointers:[],desc:"Linked List — empty singly linked list",detail:"Value + next pointer per node",code:`head=None`,badge:"INIT",badgeCls:"badge-divide"});
  for (const op of ops) {
    if (op.op==="append"&&op.val!=null) {
      list.push(op.val);
      steps.push({items:list.map((v,i)=>({val:v,state:i===list.length-1?"pushing" as const:"default" as const})),
        pointers:[{name:"head",idx:0},{name:"tail",idx:list.length-1}],
        desc:`Append <b>${op.val}</b> to tail`,detail:`Traverse to end, link new node`,
        code:`tail.next=Node(${op.val})\ntail=new_node`,badge:"APPEND →",badgeCls:"badge-merge"});
    } else if (op.op==="prepend"&&op.val!=null) {
      list.unshift(op.val);
      steps.push({items:list.map((v,i)=>({val:v,state:i===0?"pushing" as const:"default" as const})),
        pointers:[{name:"head",idx:0},{name:"tail",idx:list.length-1}],
        desc:`Prepend <b>${op.val}</b> — new head`,detail:`new_node.next=old_head`,
        code:`new_node.next=head\nhead=new_node`,badge:"PREPEND ←",badgeCls:"badge-divide"});
    } else if (op.op==="delete"&&op.val!=null) {
      const idx=list.indexOf(op.val);
      if (idx>=0) {
        steps.push({items:list.map((v,i)=>({val:v,state:i===idx?"popping" as const:"default" as const})),
          pointers:[{name:"head",idx:0}],
          desc:`Delete node <b>${op.val}</b>`,detail:`Traverse to predecessor, bypass`,
          code:`prev.next=node.next`,badge:"DELETE ✕",badgeCls:"badge-swap"});
        list.splice(idx,1);
      }
    }
  }
  return steps;
}

// ─────────────────────────────────────────────────────────
//  UTILS
// ─────────────────────────────────────────────────────────
function randArray(n=9): number[] {
  const v=new Set<number>();
  while(v.size<n) v.add(Math.floor(Math.random()*72)+8);
  return [...v];
}
const MAX_H=175;

// ─────────────────────────────────────────────────────────
//  SUB-VIEWS
// ─────────────────────────────────────────────────────────
function SortingView({step}:{step:VizStep}) {
  if (!step) return null;
  const maxVal=Math.max(...step.arr);
  return (
    <div className="av2-array-container">
      {step.arr.map((v,i)=>{
        let cls="av2-bar-default";
        if (step.sorted?.includes(i)) cls="av2-bar-sorted";
        if (step.hi?.includes(i))     cls=step.type==="swap"?"av2-bar-swapping":"av2-bar-comparing";
        if (step.pivot?.includes(i))  cls="av2-bar-pivot";
        const h=Math.max(26,Math.round((v/maxVal)*MAX_H));
        const isI=step.hi?.length>=2&&i===step.hi[0];
        const isJ=step.hi?.length>=2&&i===step.hi[1];
        const isMid=step.subarray&&i===Math.floor((step.subarray[0]+step.subarray[1])/2);
        return (
          <div key={i} className="av2-bar">
            <div className={`av2-bar-rect ${cls}`} style={{height:h}}>
              <span className="av2-bar-value">{v}</span>
              {isI&&<div className="av2-ptr av2-ptr-i">i</div>}
              {isJ&&<div className="av2-ptr av2-ptr-j">j</div>}
              {isMid&&!isI&&!isJ&&<div className="av2-ptr av2-ptr-mid">mid</div>}
            </div>
            <span className="av2-bar-index">{i}</span>
          </div>
        );
      })}
    </div>
  );
}

function BSTView({steps,idx}:{steps:BSTStep[];idx:number}) {
  const step=steps[idx];
  if (!step||!step.nodes.length) return (
    <div className="av2-placeholder">
      <div style={{fontSize:48}}>🌳</div>
      <p>Type values above and click Insert</p>
    </div>
  );
  return (
    <svg className="av2-svg" viewBox="0 0 560 340">
      {step.edges.map((e,i)=><line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} className="av2-bst-edge"/>)}
      {step.nodes.map(n=>(
        <g key={n.id} transform={`translate(${n.x},${n.y})`}>
          <circle r={22} className={`av2-bst-node av2-bst-${n.state}`}/>
          <text className="av2-svg-label" textAnchor="middle" dominantBaseline="middle">{n.val}</text>
        </g>
      ))}
    </svg>
  );
}

function GraphView({steps,idx}:{steps:GraphStep[];idx:number}) {
  const step=steps[idx];
  if (!step) return <div className="av2-placeholder"><p>Loading…</p></div>;
  return (
    <svg className="av2-svg" viewBox="0 0 440 330">
      {GRAPH_EDGES.map((e,i)=>{
        const n1=GRAPH_NODES[e.from],n2=GRAPH_NODES[e.to];
        const active=step.active.includes(e.from)&&step.active.includes(e.to);
        return (
          <g key={i}>
            <line x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y} className={`av2-graph-edge${active?" av2-graph-edge-active":""}`}/>
            {e.weight!=null&&<text x={(n1.x+n2.x)/2} y={(n1.y+n2.y)/2-6} className="av2-graph-weight">{e.weight}</text>}
          </g>
        );
      })}
      {GRAPH_NODES.map(n=>{
        const visited=step.visited.includes(n.id);
        const active=step.active.includes(n.id);
        const inQ=step.queue.includes(n.id);
        let cls="av2-graph-node";
        if (active) cls+=" av2-graph-active";
        else if (visited) cls+=" av2-graph-visited";
        else if (inQ) cls+=" av2-graph-queued";
        return (
          <g key={n.id} transform={`translate(${n.x},${n.y})`}>
            <circle r={22} className={cls}/>
            <text className="av2-svg-label" textAnchor="middle" dominantBaseline="middle">{n.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function DSView({steps,idx,mode}:{steps:DSStep[];idx:number;mode:string}) {
  const step=steps[idx];
  if (!step) return <div className="av2-placeholder"><p>Loading…</p></div>;
  const isLL=mode==="ll";
  return (
    <div className="av2-ds-container">
      {step.items.length===0
        ?<div className="av2-ds-empty">Empty</div>
        :<div className={`av2-ds-items${isLL?" av2-ds-items-ll":""}`}>
          {step.items.map((item,i)=>(
            <div key={i} style={{position:"relative",display:"flex",alignItems:"center",gap:4}}>
              <div className={`av2-ds-item av2-ds-${item.state}`}>
                <span className="av2-ds-val">{item.val}</span>
                {step.pointers?.map(p=>p.idx===i&&<span key={p.name} className="av2-ds-ptr">{p.name}</span>)}
              </div>
              {isLL&&i<step.items.length-1&&<span className="av2-ds-arrow">→</span>}
            </div>
          ))}
        </div>
      }
    </div>
  );
}

function UFView({steps,idx}:{steps:UFStep[];idx:number}) {
  const step=steps[idx];
  if (!step) return <div className="av2-placeholder"><p>Loading…</p></div>;
  const N=step.parent.length;
  const findRoot=(i:number)=>{ let x=i; while(step.parent[x]!==x) x=step.parent[x]; return x; };
  const roots=Array.from({length:N},(_,i)=>findRoot(i));
  const palette=["#00D4FF","#10F5A0","#A78BFA","#FB923C","#F87171","#FCD34D","#0EA5E9","#34D399"];
  const colorMap:Record<number,string>={};
  [...new Set(roots)].forEach((r,i)=>{colorMap[r]=palette[i%palette.length];});
  return (
    <div className="av2-uf-container">
      {Array.from({length:N},(_,i)=>(
        <div key={i} className={`av2-uf-node${step.highlighted.includes(i)?" av2-uf-active":""}`}
          style={{borderColor:colorMap[roots[i]],color:colorMap[roots[i]]}}>
          <span className="av2-uf-val">{i}</span>
          <span className="av2-uf-meta">p:{step.parent[i]}</span>
          <span className="av2-uf-meta">r:{step.rank[i]}</span>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────────────────
export default function AlgorithmVisualizer({
  onClose, defaultAlgo="bubble", isFullscreen=false, onToggleFullscreen,
}: AlgorithmVisualizerProps) {
  const [algoKey,setAlgoKey]         = useState(defaultAlgo);
  const [sortSteps,setSortSteps]     = useState<VizStep[]>([]);
  const [sortIdx,setSortIdx]         = useState(0);
  const [playing,setPlaying]         = useState(false);
  const [logEntries,setLogEntries]   = useState<{text:string;cls:string}[]>([]);
  const [category,setCategory]       = useState<VizCategory>("sorting");
  const [bstRoot,setBstRoot]         = useState<BSTNode|null>(null);
  const [bstSteps,setBstSteps]       = useState<BSTStep[]>([]);
  const [bstIdx,setBstIdx]           = useState(0);
  const [bstInput,setBstInput]       = useState("");
  const [graphAlgo,setGraphAlgo]     = useState<"bfs"|"dfs"|"dijkstra">("bfs");
  const [graphSteps,setGraphSteps]   = useState<GraphStep[]>([]);
  const [graphIdx,setGraphIdx]       = useState(0);
  const [graphPlaying,setGraphPlaying] = useState(false);
  const [dsMode,setDsMode]           = useState<"stack"|"queue"|"ll">("stack");
  const [dsSteps,setDsSteps]         = useState<DSStep[]>([]);
  const [dsIdx,setDsIdx]             = useState(0);
  const [dsPlaying,setDsPlaying]     = useState(false);
  const [ufSteps,setUfSteps]         = useState<UFStep[]>([]);
  const [ufIdx,setUfIdx]             = useState(0);
  const [ufPlaying,setUfPlaying]     = useState(false);
  const [speed,setSpeed]             = useState(700);
  const timerRef = useRef<ReturnType<typeof setTimeout>|null>(null);
  const logRef   = useRef<HTMLDivElement>(null);

  const loadAlgo = useCallback((key:string)=>{
    if(timerRef.current) clearTimeout(timerRef.current);
    setPlaying(false);
    const s=ALGOS[key].generate(randArray());
    setSortSteps(s); setSortIdx(0); setLogEntries([]);
  },[]);

  useEffect(()=>{loadAlgo(defaultAlgo);},[]);
  useEffect(()=>{
    const s=graphAlgo==="bfs"?genBFS():graphAlgo==="dfs"?genDFS():genDijkstra();
    setGraphSteps(s);setGraphIdx(0);setGraphPlaying(false);
  },[graphAlgo]);
  useEffect(()=>{
    const s=dsMode==="stack"?genStack():dsMode==="queue"?genQueue():genLinkedList();
    setDsSteps(s);setDsIdx(0);setDsPlaying(false);
  },[dsMode]);
  useEffect(()=>{setUfSteps(genUnionFind());setUfIdx(0);setUfPlaying(false);},[]);

  useEffect(()=>{
    if(!playing) return;
    if(sortIdx>=sortSteps.length-1){setPlaying(false);return;}
    timerRef.current=setTimeout(()=>{
      setSortIdx(i=>{
        const n=i+1, s=sortSteps[n];
        if(s) setLogEntries(prev=>[...prev.slice(-49),{text:s.desc.replace(/<[^>]+>/g,""),cls:s.log}]);
        return n;
      });
    },speed);
    return ()=>{if(timerRef.current) clearTimeout(timerRef.current);};
  },[playing,sortIdx,sortSteps,speed]);

  useEffect(()=>{
    if(!graphPlaying) return;
    if(graphIdx>=graphSteps.length-1){setGraphPlaying(false);return;}
    timerRef.current=setTimeout(()=>setGraphIdx(i=>i+1),speed);
    return ()=>{if(timerRef.current) clearTimeout(timerRef.current);};
  },[graphPlaying,graphIdx,graphSteps,speed]);

  useEffect(()=>{
    if(!dsPlaying) return;
    if(dsIdx>=dsSteps.length-1){setDsPlaying(false);return;}
    timerRef.current=setTimeout(()=>setDsIdx(i=>i+1),speed);
    return ()=>{if(timerRef.current) clearTimeout(timerRef.current);};
  },[dsPlaying,dsIdx,dsSteps,speed]);

  useEffect(()=>{
    if(!ufPlaying) return;
    if(ufIdx>=ufSteps.length-1){setUfPlaying(false);return;}
    timerRef.current=setTimeout(()=>setUfIdx(i=>i+1),speed);
    return ()=>{if(timerRef.current) clearTimeout(timerRef.current);};
  },[ufPlaying,ufIdx,ufSteps,speed]);

  useEffect(()=>{if(logRef.current) logRef.current.scrollTop=logRef.current.scrollHeight;},[logEntries]);

  function handleBSTInsert() {
    const vals=bstInput.split(/[\s,]+/).map(Number).filter(v=>!isNaN(v)&&v>0&&v<999);
    if(!vals.length) return;
    let root=bstRoot; const allSteps:BSTStep[]=[];
    for (const v of vals) root=bstInsertSteps(root,v,allSteps);
    allSteps.push({nodes:layoutBST(root),edges:buildEdges(root),
      desc:`<b>Inserted [${vals.join(", ")}]</b>`,detail:`Nodes: ${layoutBST(root).length}`,
      code:`# insert complete ✓`,badge:"DONE ✓",badgeCls:"badge-sorted"});
    setBstRoot(root);setBstSteps(allSteps);setBstIdx(0);setBstInput("");
  }

  const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
  function stepSort(d:number){if(timerRef.current)clearTimeout(timerRef.current);setPlaying(false);setSortIdx(i=>clamp(i+d,0,sortSteps.length-1));}
  function stepGraph(d:number){setGraphPlaying(false);setGraphIdx(i=>clamp(i+d,0,graphSteps.length-1));}
  function stepDS(d:number){setDsPlaying(false);setDsIdx(i=>clamp(i+d,0,dsSteps.length-1));}
  function stepUF(d:number){setUfPlaying(false);setUfIdx(i=>clamp(i+d,0,ufSteps.length-1));}
  function stepBST(d:number){setBstIdx(i=>clamp(i+d,0,bstSteps.length-1));}

  function handleReset() {
    if(category==="sorting") loadAlgo(algoKey);
    else if(category==="graph"){const s=graphAlgo==="bfs"?genBFS():graphAlgo==="dfs"?genDFS():genDijkstra();setGraphSteps(s);setGraphIdx(0);setGraphPlaying(false);}
    else if(category==="ds"){const s=dsMode==="stack"?genStack():dsMode==="queue"?genQueue():genLinkedList();setDsSteps(s);setDsIdx(0);setDsPlaying(false);}
    else if(category==="uf"){setUfSteps(genUnionFind());setUfIdx(0);setUfPlaying(false);}
    else if(category==="bst"){setBstRoot(null);setBstSteps([]);setBstIdx(0);_bstId=0;}
  }

  function handlePlayPause() {
    if(category==="sorting"){if(sortIdx>=sortSteps.length-1){setSortIdx(0);setLogEntries([]);}setPlaying(p=>!p);}
    else if(category==="graph"){if(graphIdx>=graphSteps.length-1)setGraphIdx(0);setGraphPlaying(p=>!p);}
    else if(category==="ds"){if(dsIdx>=dsSteps.length-1)setDsIdx(0);setDsPlaying(p=>!p);}
    else if(category==="uf"){if(ufIdx>=ufSteps.length-1)setUfIdx(0);setUfPlaying(p=>!p);}
  }

  const curStep:any=category==="sorting"?sortSteps[sortIdx]:category==="bst"?bstSteps[bstIdx]:category==="graph"?graphSteps[graphIdx]:category==="ds"?dsSteps[dsIdx]:ufSteps[ufIdx];
  const curIdx=category==="sorting"?sortIdx:category==="bst"?bstIdx:category==="graph"?graphIdx:category==="ds"?dsIdx:ufIdx;
  const totSteps=category==="sorting"?sortSteps.length:category==="bst"?bstSteps.length:category==="graph"?graphSteps.length:category==="ds"?dsSteps.length:ufSteps.length;
  const isPlaying=category==="sorting"?playing:category==="graph"?graphPlaying:category==="ds"?dsPlaying:category==="uf"?ufPlaying:false;
  const algo=ALGOS[algoKey];

  return (
    <div className={`av2-root${isFullscreen?" av2-fullscreen":""}`}>

      {/* HEADER */}
      <div className="av2-header">
        <button className="av2-back-btn" onClick={onClose}>← Back</button>
        <div className="av2-header-info">
          <h2>Algorithm Visualizer</h2>
          <p>Step-by-step interactive visualization</p>
        </div>
        <div className="av2-cat-tabs">
          {([
            {key:"sorting",label:"Sorting",      emoji:"📊"},
            {key:"bst",    label:"BST",           emoji:"🌳"},
            {key:"graph",  label:"Graph",         emoji:"🕸️"},
            {key:"ds",     label:"Stack/Queue/LL",emoji:"📦"},
            {key:"uf",     label:"Union-Find",    emoji:"🔗"},
          ] as const).map(c=>(
            <button key={c.key} className={`av2-cat-tab${category===c.key?" av2-cat-active":""}`}
              onClick={()=>setCategory(c.key)}>
              <span>{c.emoji}</span>
              <span className="av2-cat-label">{c.label}</span>
            </button>
          ))}
        </div>
        {onToggleFullscreen&&(
          <button className="av2-fs-btn" onClick={onToggleFullscreen}>
            {isFullscreen?"⊡":"⛶"}
          </button>
        )}
      </div>

      {/* SUB-HEADER */}
      <div className="av2-sub-header">
        {category==="sorting"&&(
          <>
            <select className="av2-select" value={algoKey}
              onChange={e=>{setAlgoKey(e.target.value);loadAlgo(e.target.value);}}>
              {Object.entries(ALGOS).map(([k,v])=>(
                <option key={k} value={k}>{v.emoji} {v.name}</option>
              ))}
            </select>
            <button className="av2-ctrl-btn" onClick={()=>loadAlgo(algoKey)}>🔀 New Array</button>
            <span className="av2-meta">⏱ {algo.time} | 💾 {algo.space}</span>
          </>
        )}
        {category==="bst"&&(
          <>
            <input className="av2-input" value={bstInput}
              onChange={e=>setBstInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleBSTInsert()}
              placeholder="e.g. 50 30 70 20 40"/>
            <button className="av2-ctrl-btn-primary" onClick={handleBSTInsert} disabled={!bstInput.trim()}>+ Insert</button>
            <button className="av2-ctrl-btn" onClick={handleReset}>🗑 Clear</button>
          </>
        )}
        {category==="graph"&&(
          <>
            {(["bfs","dfs","dijkstra"] as const).map(g=>(
              <button key={g} className={`av2-ctrl-btn${graphAlgo===g?" av2-ctrl-active":""}`}
                onClick={()=>setGraphAlgo(g)}>
                {g==="bfs"?"🌊 BFS":g==="dfs"?"🔍 DFS":"🗺 Dijkstra"}
              </button>
            ))}
            <span className="av2-meta">{graphAlgo==="dijkstra"?"⏱ O((V+E) log V)":"⏱ O(V+E)"}</span>
          </>
        )}
        {category==="ds"&&(
          <>
            {(["stack","queue","ll"] as const).map(d=>(
              <button key={d} className={`av2-ctrl-btn${dsMode===d?" av2-ctrl-active":""}`}
                onClick={()=>setDsMode(d)}>
                {d==="stack"?"📚 Stack":d==="queue"?"🚶 Queue":"🔗 Linked List"}
              </button>
            ))}
          </>
        )}
        {category==="uf"&&(
          <>
            <span className="av2-meta">Path Compression + Union by Rank — 8 elements</span>
            <button className="av2-ctrl-btn" onClick={handleReset}>↺ Restart</button>
          </>
        )}
      </div>

      {/* BODY */}
      <div className="av2-body">
        <div className="av2-main">
          <div className="av2-stage">
            <div className="av2-stage-label">
              {category==="sorting"?"ARRAY VISUALIZATION":category==="bst"?"BINARY SEARCH TREE":category==="graph"?`${graphAlgo.toUpperCase()} TRAVERSAL`:category==="ds"?`${dsMode==="stack"?"STACK":dsMode==="queue"?"QUEUE":"LINKED LIST"} OPERATIONS`:"UNION-FIND"}
            </div>
            {category==="sorting"&&sortSteps[sortIdx]&&<SortingView step={sortSteps[sortIdx]}/>}
            {category==="bst"&&<BSTView steps={bstSteps} idx={bstIdx}/>}
            {category==="graph"&&<GraphView steps={graphSteps} idx={graphIdx}/>}
            {category==="ds"&&<DSView steps={dsSteps} idx={dsIdx} mode={dsMode}/>}
            {category==="uf"&&<UFView steps={ufSteps} idx={ufIdx}/>}
            {category==="sorting"&&(
              <div className="av2-legend">
                {[{cls:"av2-bar-default",label:"Unsorted"},{cls:"av2-bar-comparing",label:"Comparing"},
                  {cls:"av2-bar-swapping",label:"Swapping"},{cls:"av2-bar-pivot",label:"Pivot"},
                  {cls:"av2-bar-sorted",label:"Sorted ✓"}].map(({cls,label})=>(
                  <div key={label} className="av2-legend-item">
                    <div className={`av2-legend-dot ${cls}`}/>{label}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="av2-step-panel">
            <div className="av2-stage-label">STEP INFO</div>
            {curStep?(
              <>
                <span className={`av2-badge ${curStep.badgeCls??"badge-info"}`}>{curStep.badge??"—"}</span>
                <div className="av2-step-desc" dangerouslySetInnerHTML={{__html:curStep.desc??""}}/>
                <div className="av2-step-detail">{curStep.detail}</div>
                <pre className="av2-step-code">{curStep.code}</pre>
              </>
            ):<div className="av2-step-empty">{category==="bst"?"Insert values above":"Press ▶ Play to begin"}</div>}
            {category==="sorting"&&algo&&(
              <div className="av2-complexity-row">
                <div className="av2-cc-chip"><div className="av2-cc-label">TIME</div><div className="av2-cc-val">{algo.time}</div></div>
                <div className="av2-cc-chip"><div className="av2-cc-label">SPACE</div><div className="av2-cc-val">{algo.space}</div></div>
              </div>
            )}
            {category==="sorting"&&(
              <div>
                <div className="av2-stage-label" style={{marginBottom:5}}>OPERATION LOG</div>
                <div className="av2-log" ref={logRef}>
                  {logEntries.map((e,i)=>(
                    <div key={i} className={`av2-log-entry av2-log-${e.cls}`}>{e.text}</div>
                  ))}
                </div>
              </div>
            )}
            {totSteps>0&&(
              <div>
                <div className="av2-prog-labels">
                  <span>Step {curIdx+1}/{totSteps}</span>
                  <span>{Math.round(((curIdx+1)/totSteps)*100)}%</span>
                </div>
                <div className="av2-prog-track">
                  <div className="av2-prog-fill" style={{width:`${((curIdx+1)/totSteps)*100}%`}}/>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CONTROLS */}
        <div className="av2-controls">
          <button className="av2-ctrl-btn" disabled={curIdx===0||category==="bst"}
            onClick={()=>{if(category==="sorting")stepSort(-curIdx);else if(category==="graph")stepGraph(-curIdx);else if(category==="ds")stepDS(-curIdx);else stepUF(-curIdx);}}>⏮</button>
          <button className="av2-ctrl-btn" disabled={curIdx===0}
            onClick={()=>{if(category==="sorting")stepSort(-1);else if(category==="graph")stepGraph(-1);else if(category==="ds")stepDS(-1);else if(category==="uf")stepUF(-1);else stepBST(-1);}}>‹ Prev</button>
          {category!=="bst"&&(
            <button className={`av2-ctrl-btn-primary${isPlaying?" av2-btn-pause":""}`} onClick={handlePlayPause}>
              {isPlaying?"⏸ Pause":"▶ Play"}
            </button>
          )}
          <button className="av2-ctrl-btn" disabled={curIdx>=totSteps-1}
            onClick={()=>{if(category==="sorting")stepSort(1);else if(category==="graph")stepGraph(1);else if(category==="ds")stepDS(1);else if(category==="uf")stepUF(1);else stepBST(1);}}>Next ›</button>
          <button className="av2-ctrl-btn" disabled={curIdx>=totSteps-1||category==="bst"}
            onClick={()=>{if(category==="sorting")stepSort(totSteps);else if(category==="graph")stepGraph(totSteps);else if(category==="ds")stepDS(totSteps);else stepUF(totSteps);}}>⏭</button>
          <div className="av2-speed-wrap">
            <span className="av2-speed-label">Speed</span>
            <input type="range" className="av2-speed-slider" min={100} max={1500} step={100}
              value={1600-speed} onChange={e=>setSpeed(1600-Number(e.target.value))}/>
          </div>
          <button className="av2-ctrl-btn" onClick={handleReset}>↺ Reset</button>
        </div>
      </div>
    </div>
  );
}
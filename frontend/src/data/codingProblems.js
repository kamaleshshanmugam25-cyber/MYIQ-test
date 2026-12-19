const BASIC_ARCHETYPES = [
  {
    baseTitle: 'Sum of Elements',
    topic: 'Arrays · Loops',
    fnName: 'solve',
    desc: (k) => `Given an integer array nums, return the sum of all elements multiplied by ${k}.`,
    ex: (k) => `Input: nums = [1, 2, 3]  →  Output: ${6 * k}`,
    solve: (nums, k) => nums.reduce((a, b) => a + b, 0) * k,
    cases: [[1, 2, 3], [4, 5, 6], [-2, 8, 4]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Count Divisible Values',
    topic: 'Modulo · Conditionals',
    fnName: 'solve',
    desc: (k) => `Given an integer array nums, return how many elements are divisible by ${k}.`,
    ex: (k) => `Input: nums = [${k}, ${k + 1}, ${k * 2}]  →  Output: 2`,
    solve: (nums, k) => nums.filter((n) => n % k === 0).length,
    cases: null,
    genCases: (k) => [[k, k + 1, k * 2], [1, 2, k * 3, k * 4], [k * 5, k * 2 + 1]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Maximum Value Above Threshold',
    topic: 'Arrays · Comparison',
    fnName: 'solve',
    desc: (k) => `Return the maximum element in nums, or ${k} if all elements are smaller than ${k}.`,
    ex: (k) => `Input: nums = [1, ${k + 5}, 2]  →  Output: ${k + 5}`,
    solve: (nums, k) => Math.max(k, ...nums),
    cases: null,
    genCases: (k) => [[1, k + 5, 2], [k - 3, k - 1], [k + 10, k + 2]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Count Vowels Plus Offset',
    topic: 'Strings · Iteration',
    fnName: 'solve',
    desc: (k) => `Given a lowercase string s, count the vowels (a,e,i,o,u) and add ${k}.`,
    ex: (k) => `Input: s = "apple"  →  Output: ${2 + k}`,
    solve: (s, k) => (s.match(/[aeiou]/g) || []).length + k,
    cases: ['apple', 'rhythm', 'education'],
    sig: { js: 's', py: 's: str', java: 'String s', cpp: 'string s', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Palindrome Check',
    topic: 'Two Pointers · Strings',
    fnName: 'solve',
    desc: (k) => `Return true if string s of length at least ${k} reads the same forward and backward (alphanumeric, lowercase).`,
    ex: () => `Input: s = "madam"  →  Output: true`,
    solve: (s, k) => {
      const c = s.toLowerCase().replace(/[^a-z0-9]/g, '');
      return c.length >= k && c === c.split('').reverse().join('');
    },
    cases: ['madam', 'hello', 'racecar'],
    sig: { js: 's', py: 's: str', java: 'String s', cpp: 'string s', retJava: 'boolean', retCpp: 'bool', defJava: 'false', defCpp: 'false' },
  },
  {
    baseTitle: 'Factorial Modulo',
    topic: 'Math · Loops',
    fnName: 'solve',
    desc: (k) => `Compute n! % ${100 + k} for a non-negative integer n.`,
    ex: (k) => `Input: n = 5  →  Output: ${120 % (100 + k)}`,
    solve: (n, k) => {
      let r = 1;
      for (let i = 2; i <= n; i++) r = (r * i) % (100 + k);
      return r;
    },
    cases: [0, 5, 7],
    sig: { js: 'n', py: 'n: int', java: 'int n', cpp: 'int n', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Filter Greater Than Target',
    topic: 'Arrays · Counting',
    fnName: 'solve',
    desc: (k) => `Return the count of numbers in nums strictly greater than ${k}.`,
    ex: (k) => `Input: nums = [${k - 1}, ${k + 2}, ${k + 5}]  →  Output: 2`,
    solve: (nums, k) => nums.filter((x) => x > k).length,
    cases: null,
    genCases: (k) => [[k - 1, k + 2, k + 5], [k, k - 2], [k + 1, k + 3, k + 7]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
];

const INTERMEDIATE_ARCHETYPES = [
  {
    baseTitle: 'Two Sum Pair Exists',
    topic: 'Hash Map · Arrays',
    fnName: 'solve',
    desc: (k) => `Return true if any two distinct indices in nums sum to ${k * 3}.`,
    ex: (k) => `Input: nums = [${k}, ${k * 2}, 1]  →  Output: true`,
    solve: (nums, k) => {
      const target = k * 3;
      const seen = new Set();
      for (const n of nums) {
        if (seen.has(target - n)) return true;
        seen.add(n);
      }
      return false;
    },
    cases: null,
    genCases: (k) => [[k, k * 2, 1], [1, 2, 3], [k * 3 - 4, 4, 9]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'boolean', retCpp: 'bool', defJava: 'false', defCpp: 'false' },
  },
  {
    baseTitle: 'Maximum Subarray Plus Bias',
    topic: 'Kadane · Dynamic Programming',
    fnName: 'solve',
    desc: (k) => `Find the maximum contiguous subarray sum of nums, then add ${k}.`,
    ex: (k) => `Input: nums = [-2, 1, -3, 4, -1, 2, 1]  →  Output: ${6 + k}`,
    solve: (nums, k) => {
      let cur = nums[0], best = nums[0];
      for (let i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
      }
      return best + k;
    },
    cases: [[-2, 1, -3, 4, -1, 2, 1], [1, 2, 3], [-5, -1, -3]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Sliding Window Max Sum',
    topic: 'Sliding Window',
    fnName: 'solve',
    desc: (k) => `Given nums, return the maximum sum of any contiguous subarray of size ${Math.min(4, (k % 3) + 2)}.`,
    ex: (k) => {
      const w = Math.min(4, (k % 3) + 2);
      return `Window size ${w}: Input [1, 4, 2, 10, 2] → max ${w}-window sum`;
    },
    solve: (nums, k) => {
      const w = Math.min(4, (k % 3) + 2);
      let sum = 0;
      for (let i = 0; i < w; i++) sum += nums[i];
      let best = sum;
      for (let i = w; i < nums.length; i++) {
        sum += nums[i] - nums[i - w];
        best = Math.max(best, sum);
      }
      return best;
    },
    cases: [[1, 4, 2, 10, 2], [5, 1, 3, 2, 8], [2, 2, 2, 2]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Climbing Stairs Variant',
    topic: 'Dynamic Programming',
    fnName: 'solve',
    desc: (k) => `You can climb 1 or 2 steps at a time. Return distinct ways to reach step n + ${k % 4}.`,
    ex: (k) => `Input: n = 3 (target ${3 + (k % 4)})`,
    solve: (n, k) => {
      const t = n + (k % 4);
      if (t <= 1) return 1;
      let a = 1, b = 1;
      for (let i = 2; i <= t; i++) [a, b] = [b, a + b];
      return b;
    },
    cases: [1, 3, 6],
    sig: { js: 'n', py: 'n: int', java: 'int n', cpp: 'int n', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Binary Search Index',
    topic: 'Binary Search',
    fnName: 'solve',
    desc: (k) => `Given sorted array nums, return index of ${k * 2} using binary search, or -1 if absent.`,
    ex: (k) => `Input: nums = [1, ${k * 2}, ${k * 2 + 5}]  →  Output: 1`,
    solve: (nums, k) => {
      const target = k * 2;
      let l = 0, r = nums.length - 1;
      while (l <= r) {
        const m = (l + r) >> 1;
        if (nums[m] === target) return m;
        if (nums[m] < target) l = m + 1;
        else r = m - 1;
      }
      return -1;
    },
    cases: null,
    genCases: (k) => [[1, k * 2, k * 2 + 5], [2, 4, 6], [k * 2 - 3, k * 2 - 1, k * 2, k * 2 + 8]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '-1', defCpp: '-1' },
  },
  {
    baseTitle: 'Unique Element Count',
    topic: 'Sets · Hashing',
    fnName: 'solve',
    desc: (k) => `Return the number of unique integers in nums multiplied by ${(k % 3) + 1}.`,
    ex: (k) => `Input: nums = [1, 2, 2, 3]  →  Output: ${3 * ((k % 3) + 1)}`,
    solve: (nums, k) => new Set(nums).size * ((k % 3) + 1),
    cases: [[1, 2, 2, 3], [5, 5, 5], [1, 2, 3, 4]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Valid Brackets Balance',
    topic: 'Stack · Strings',
    fnName: 'solve',
    desc: () => `Given a string s containing '(', ')', '[', ']', '{', '}', return true if brackets are balanced.`,
    ex: () => `Input: s = "({[]})"  →  Output: true`,
    solve: (s) => {
      const st = [];
      const map = { ')': '(', ']': '[', '}': '{' };
      for (const ch of s) {
        if (ch === '(' || ch === '[' || ch === '{') st.push(ch);
        else if (map[ch] && st.pop() !== map[ch]) return false;
      }
      return st.length === 0;
    },
    cases: ['({[]})', '([)]', '{[]}'],
    sig: { js: 's', py: 's: str', java: 'String s', cpp: 'string s', retJava: 'boolean', retCpp: 'bool', defJava: 'false', defCpp: 'false' },
  },
];

const ADVANCED_ARCHETYPES = [
  {
    baseTitle: 'House Robber Max Loot',
    topic: 'Dynamic Programming',
    fnName: 'solve',
    desc: (k) => `Maximize sum of non-adjacent elements in nums, then add bonus ${k}.`,
    ex: (k) => `Input: nums = [2, 7, 9, 3, 1]  →  Output: ${12 + k}`,
    solve: (nums, k) => {
      let prev2 = 0, prev1 = 0;
      for (const n of nums) {
        const next = Math.max(prev1, prev2 + n);
        prev2 = prev1;
        prev1 = next;
      }
      return prev1 + k;
    },
    cases: [[2, 7, 9, 3, 1], [1, 2, 3, 1], [5, 1, 1, 5]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Longest Increasing Subsequence',
    topic: 'DP · Binary Search',
    fnName: 'solve',
    desc: () => `Return the length of the longest strictly increasing subsequence in nums.`,
    ex: () => `Input: nums = [10, 9, 2, 5, 3, 7, 101, 18]  →  Output: 4`,
    solve: (nums) => {
      const tails = [];
      for (const x of nums) {
        let l = 0, r = tails.length;
        while (l < r) {
          const m = (l + r) >> 1;
          if (tails[m] < x) l = m + 1;
          else r = m;
        }
        tails[l] = x;
      }
      return tails.length;
    },
    cases: [[10, 9, 2, 5, 3, 7, 101, 18], [0, 1, 0, 3, 2, 3], [7, 7, 7]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Coin Change Minimum Coins',
    topic: 'Unbounded Knapsack DP',
    fnName: 'solve',
    desc: (k) => `Using coin denominations in coins, return minimum coins needed to make amount ${10 + (k % 8)}, or -1.`,
    ex: (k) => `Amount = ${10 + (k % 8)}, coins = [1, 2, 5]`,
    solve: (coins, k) => {
      const amount = 10 + (k % 8);
      const dp = Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let a = 1; a <= amount; a++) {
        for (const c of coins) {
          if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        }
      }
      return dp[amount] === Infinity ? -1 : dp[amount];
    },
    cases: [[1, 2, 5], [2], [1, 3, 4]],
    sig: { js: 'coins', py: 'coins', java: 'int[] coins', cpp: 'vector<int>& coins', retJava: 'int', retCpp: 'int', defJava: '-1', defCpp: '-1' },
  },
  {
    baseTitle: 'Jump Game Reachability',
    topic: 'Greedy · Arrays',
    fnName: 'solve',
    desc: () => `Each element in nums is your max jump length. Return true if you can reach the last index.`,
    ex: () => `Input: nums = [2, 3, 1, 1, 4]  →  Output: true`,
    solve: (nums) => {
      let reach = 0;
      for (let i = 0; i < nums.length; i++) {
        if (i > reach) return false;
        reach = Math.max(reach, i + nums[i]);
      }
      return true;
    },
    cases: [[2, 3, 1, 1, 4], [3, 2, 1, 0, 4], [2, 0, 0]],
    sig: { js: 'nums', py: 'nums', java: 'int[] nums', cpp: 'vector<int>& nums', retJava: 'boolean', retCpp: 'bool', defJava: 'false', defCpp: 'false' },
  },
  {
    baseTitle: 'Longest Unique Substring',
    topic: 'Sliding Window · Hash Map',
    fnName: 'solve',
    desc: () => `Given a string s, find the length of the longest substring without repeating characters.`,
    ex: () => `Input: s = "abcabcbb"  →  Output: 3`,
    solve: (s) => {
      const seen = new Map();
      let left = 0, best = 0;
      for (let r = 0; r < s.length; r++) {
        if (seen.has(s[r]) && seen.get(s[r]) >= left) left = seen.get(s[r]) + 1;
        seen.set(s[r], r);
        best = Math.max(best, r - left + 1);
      }
      return best;
    },
    cases: ['abcabcbb', 'bbbbb', 'pwwkew'],
    sig: { js: 's', py: 's: str', java: 'String s', cpp: 'string s', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
  {
    baseTitle: 'Trapping Rain Water',
    topic: 'Two Pointers · Monotonic',
    fnName: 'solve',
    desc: () => `Given elevation map height, compute how much water it can trap after raining.`,
    ex: () => `Input: height = [0,1,0,2,1,0,1,3,2,1,2,1]  →  Output: 6`,
    solve: (h) => {
      let l = 0, r = h.length - 1, lm = 0, rm = 0, ans = 0;
      while (l < r) {
        if (h[l] < h[r]) {
          lm = Math.max(lm, h[l]);
          ans += lm - h[l++];
        } else {
          rm = Math.max(rm, h[r]);
          ans += rm - h[r--];
        }
      }
      return ans;
    },
    cases: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], [4, 2, 0, 3, 2, 5], [1, 2, 3]],
    sig: { js: 'height', py: 'height', java: 'int[] height', cpp: 'vector<int>& height', retJava: 'int', retCpp: 'int', defJava: '0', defCpp: '0' },
  },
];

function buildProblems(archetypes, count, level, prefix) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const arch = archetypes[i % archetypes.length];
    const variant = Math.floor(i / archetypes.length) + 1;
    const k = variant + 1;
    const rawCases = arch.genCases ? arch.genCases(k) : arch.cases;
    const tests = rawCases.map((input) => ({
      args: [input],
      expected: arch.solve(Array.isArray(input) ? [...input] : input, k),
    }));
    const s = arch.sig;
    list.push({
      id: `${prefix}-${String(i + 1).padStart(3, '0')}`,
      number: i + 1,
      title: `${arch.baseTitle} #${variant}`,
      level,
      topic: arch.topic,
      description: arch.desc(k),
      example: arch.ex(k),
      constraints: `Time limit: O(n log n) or better · Variant #${variant}`,
      fnName: arch.fnName,
      tests,
      starter: {
        javascript: `function ${arch.fnName}(${s.js}) {\n  // Write your ${level.toLowerCase()} solution here\n  \n}`,
        python: `def ${arch.fnName}(${s.py}):\n    # Write your ${level.toLowerCase()} solution here\n    pass`,
        java: `class Solution {\n    public ${s.retJava} ${arch.fnName}(${s.java}) {\n        // Write your ${level.toLowerCase()} solution here\n        return ${s.defJava};\n    }\n}`,
        cpp: `${s.retCpp} ${arch.fnName}(${s.cpp}) {\n    // Write your ${level.toLowerCase()} solution here\n    return ${s.defCpp};\n}`,
      },
    });
  }
  return list;
}

export const CODING_PROBLEMS = [
  ...buildProblems(BASIC_ARCHETYPES, 70, 'Basic', 'basic'),
  ...buildProblems(INTERMEDIATE_ARCHETYPES, 70, 'Intermediate', 'inter'),
  ...buildProblems(ADVANCED_ARCHETYPES, 60, 'Advanced', 'adv'),
];

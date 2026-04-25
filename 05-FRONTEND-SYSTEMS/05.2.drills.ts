// DRILLS: Frontend Systems Performance
// NO ANSWERS PROVIDED

// Exercise 1.1: FCP Analysis
/*
Page load timeline:
- HTML download: 100ms
- CSS download: 100ms
- JS download: 300ms
- JS parse + compile: 200ms
- JS execute: 500ms
- Layout: 50ms
- Paint: 30ms

Questions:
1. What's FCP?
2. What's the critical path?
3. If you split JS into 2 chunks (200ms + 300ms), does FCP improve?
4. Can you make CSS async without breaking rendering?
*/

// Exercise 2.1: Bundle Size Impact
/*
Bundle: 1MB JavaScript

Low-end Android (iPhone 6 era):
- Parse + compile: 2000ms
- Execution: 1000ms
- Total: 3000ms before interactive

Modern device:
- Parse + compile: 200ms
- Execution: 100ms
- Total: 300ms before interactive

Questions:
1. What's the amplification factor?
2. At what point does bundle size matter more than network?
3. Can you reduce JS by 50%? (Remove framework?)
4. What's acceptable bundle size for 90% of users?
*/

// Exercise 3.1: Hydration Mismatch
/*
Server renders:
<button>Click me</button>

Client JavaScript expects:
<button aria-label="submit">Click me</button>

Questions:
1. What happens during hydration?
2. Does React detect the mismatch?
3. What's the user experience?
4. How do you prevent this?
*/

// Exercise 4.1: Layout Thrashing
/*
Code:
for (let i = 0; i < 100; i++) {
  elements[i].style.width = elements[i].offsetWidth + 10;
}

Optimized:
const widths = elements.map(e => e.offsetWidth);
widths.forEach((w, i) => {
  elements[i].style.width = w + 10;
});

Questions:
1. How many layouts in non-optimized code?
2. How many in optimized?
3. What's the time difference?
4. Why does batching work?
*/

// Exercise 5.1: Memory Leak Detection
/*
SPA navigation pattern:
- Page A: Attach event listeners, fetch data
- Navigate to Page B: New listeners, new data
- Navigate back to Page A: Create new page (not reusing old)

Questions:
1. How much memory grows per navigation?
2. After 100 pages, how much memory?
3. How would you detect this?
4. What's the cleanup strategy?
*/

// Exercise 6.1: Network Waterfall
/*
Page load:
1. GET /index.html (100ms)
2. Parse HTML, discover:
   - GET /app.js
   - GET /app.css
   - GET /fonts.woff2
3. All download in parallel (100ms each)
4. Parse JS: 200ms
5. Parse CSS: 50ms
6. Load fonts: 200ms (download + parse)

Questions:
1. What's total time?
2. Can you preload fonts?
3. What's the critical path?
4. Can CSS be async?
*/

// Exercise 7.1: 60FPS Budget
/*
Animation: Animate element from left to right

Each frame must complete in 16.67ms:
- JS: 10ms
- Layout: 3ms
- Paint: 2ms
- Composite: 1ms
Total: 16ms

If your animation takes:
- JS: 12ms
- Layout: 4ms
- Paint: 3ms
- Total: 19ms

Questions:
1. What FPS do you achieve?
2. Is it noticeable?
3. How do you measure (DevTools)?
4. Can you optimize individual steps?
*/

// Exercise 8.1: Code Splitting Strategy
/*
App structure:
- Common code: 100KB (router, state, etc)
- Dashboard page: 200KB
- Settings page: 150KB
- Profile page: 120KB
- Admin page: 300KB

User flow:
- Lands on Dashboard (most common)
- Occasionally visits Settings
- Rarely visits Admin

Questions:
1. How would you split code?
2. What should be in initial bundle?
3. What should be lazy loaded?
4. What's the tradeoff?
*/

// Exercise 9.1: Framework Cost
/*
Bundle sizes:
- React + ReactDOM: 40KB
- Vue + VueRouter: 30KB
- Svelte: 5KB
- No framework (vanilla): 0KB

App logic: 100KB

Total:
- React: 140KB
- Vue: 130KB
- Svelte: 105KB
- Vanilla: 100KB

Questions:
1. Is the framework worth it?
2. At what app size does framework become negligible?
3. What's the runtime cost?
4. Can you use framework selectively (islands)?
*/

// Exercise 10.1: Data Fetching Pattern
/*
Page needs data from 3 APIs:
- /api/user (100ms)
- /api/posts (200ms) - depends on user.id
- /api/comments (150ms) - depends on posts

Questions:
1. Sequential: How long?
2. Can you fetch in parallel?
3. What's the critical path?
4. Can you prefetch or cache?
*/

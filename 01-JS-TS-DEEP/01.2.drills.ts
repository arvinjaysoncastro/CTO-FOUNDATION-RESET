// DRILLS: JS/TS Deep Execution Model
// NO ANSWERS PROVIDED
// Only exercises and questions

// ============================================================
// DRILL 1: Execution Context & This Binding
// ============================================================

// Exercise 1.1: Predict the output
// What does this print and WHY?
const obj = {
  name: 'obj',
  func: function() {
    console.log(this.name);
  }
};

const fn = obj.func;
fn();  // What is printed?

obj.func();  // What is printed?

obj.func.call({ name: 'other' });  // What is printed?

const bound = obj.func.bind({ name: 'bound' });
bound();  // What is printed?

// ============================================================

// Exercise 1.2: Context in async
// Predict output and explain why execution order is wrong
class Handler {
  name = 'handler';
  
  async process() {
    console.log('1:', this.name);
    
    await Promise.resolve();
    
    console.log('2:', this.name);
    
    const callback = () => console.log('3:', this.name);
    setTimeout(callback, 0);
  }
}

const h = new Handler();
const process = h.process;
// What happens when you call process()?
// Why does this crash or behave unexpectedly?

// ============================================================
// DRILL 2: Scope Chain & Memory
// ============================================================

// Exercise 2.1: What stays in memory?
// Analyze what stays alive and what gets garbage collected
function outer() {
  const shared = new Uint8Array(1024 * 1024);  // 1MB
  const used = { data: 'important' };
  const unused = { junk: 'never used' };
  
  return {
    getUsed: () => used,
    callback: () => console.log('callback'),
  };
}

const obj = outer();
obj.getUsed();
obj.callback();

// Questions:
// - Is `shared` still in memory after outer() returns?
// - Is `unused` still in memory?
// - Why does `callback` keep everything alive?

// ============================================================

// Exercise 2.2: Scope chain lookup
// Predict what this prints
function a() {
  let x = 1;
  
  function b() {
    let x = 2;
    
    function c() {
      console.log(x);
    }
    
    c();
  }
  
  b();
}

a();  // What is printed?

// Now:
function a2() {
  let x = 1;
  
  function b2() {
    let x = 2;
    
    function c2() {
      let x = 3;
      console.log(x);
    }
    
    return c2;
  }
  
  return b2;
}

const fn2 = a2()();
fn2();  // What is printed?

// ============================================================
// DRILL 3: Closures & Shared State
// ============================================================

// Exercise 3.1: Loop closures - predict output
const fns = [];

for (var i = 0; i < 3; i++) {
  fns.push(() => console.log('var:', i));
}

fns.forEach(f => f());
// What is printed?

// Now change var to let:
const fns2 = [];

for (let i = 0; i < 3; i++) {
  fns2.push(() => console.log('let:', i));
}

fns2.forEach(f => f());
// What is printed?
// Why the difference?

// ============================================================

// Exercise 3.2: Closure state contamination
// What does this print and why is it a problem?
function createUser(id) {
  let user = { id, data: null };
  
  return {
    fetch: async () => {
      await new Promise(r => setTimeout(r, Math.random() * 100));
      user.data = { fetched: true, id };
    },
    getUser: () => user,
  };
}

const user1 = createUser(1);
const user2 = createUser(2);

user1.fetch();
user2.fetch();

setTimeout(() => {
  console.log(user1.getUser());
  console.log(user2.getUser());
}, 200);

// Questions:
// - Are both users independent or do they contaminate each other?
// - If they're independent, explain why
// - If they share state, what's the fix?

// ============================================================
// DRILL 4: Async/Await & Microtasks
// ============================================================

// Exercise 4.1: Predict execution order
console.log('1');

setTimeout(() => console.log('2'), 0);

Promise.resolve()
  .then(() => {
    console.log('3');
    return Promise.resolve();
  })
  .then(() => console.log('4'));

console.log('5');

// What order are they printed?
// Explain the exact ordering based on microtask/macrotask queues

// ============================================================

// Exercise 4.2: Async/await vs Promise.then
// Do these two functions behave identically?

async function asyncVersion() {
  console.log('a1');
  await Promise.resolve();
  console.log('a2');
}

function promiseVersion() {
  console.log('p1');
  return Promise.resolve().then(() => {
    console.log('p2');
  });
}

console.log('before');
asyncVersion();
promiseVersion();
console.log('after');

// What is printed and in what order?

// ============================================================

// Exercise 4.3: Await doesn't pause time
// Predict what happens
async function race() {
  const p1 = new Promise(r => setTimeout(() => r('p1'), 100));
  const p2 = new Promise(r => setTimeout(() => r('p2'), 50));
  
  const result1 = await p1;
  const result2 = await p2;
  
  console.log('Time taken:', Date.now() - start);
}

const start = Date.now();
race();

// Does this take 150ms or 100ms?
// Why?

// ============================================================
// DRILL 5: Event Loop & Blocking
// ============================================================

// Exercise 5.1: Event loop starvation
// What happens to the promise?
let promiseResolved = false;

Promise.resolve().then(() => {
  promiseResolved = true;
});

// Simulate heavy work
for (let i = 0; i < 1000000000; i++) {
  Math.sqrt(i);
}

console.log('Promise resolved?', promiseResolved);

// Questions:
// - Is promiseResolved true or false?
// - Why does blocking affect promise resolution?

// ============================================================

// Exercise 5.2: Starvation detection
// Which of these operations completes first?
let done = {
  timeout: false,
  promise: false,
};

setTimeout(() => {
  done.timeout = true;
}, 0);

Promise.resolve().then(() => {
  done.promise = true;
});

// Block for 1ms
const start2 = Date.now();
while (Date.now() - start2 < 1) {
  // busy wait
}

console.log(done);

// Questions:
// - Which is true first?
// - Why can promise complete before setTimeout despite both being 0ms?

// ============================================================
// DRILL 6: This Binding in Callbacks
// ============================================================

// Exercise 6.1: Lost context in async
class Service {
  id = 'service';
  
  async start() {
    // This crashes. Why?
    setTimeout(this.log, 1000);
  }
  
  log() {
    console.log('Service ID:', this.id);
  }
}

const svc = new Service();
// svc.start();  // Uncomment and predict what happens

// Fix this in 3 different ways

// ============================================================

// Exercise 6.2: Context in array methods
const obj2 = {
  name: 'obj',
  items: [1, 2, 3],
  logItem: function(item) {
    console.log(this.name, item);
  },
};

obj2.items.forEach(obj2.logItem);  // What prints?

obj2.items.forEach(obj2.logItem, obj2);  // Does this fix it?

// ============================================================
// DRILL 7: Stack Overflow & Recursion
// ============================================================

// Exercise 7.1: Why does this crash?
function deepRecurse(n) {
  if (n === 0) return 0;
  return 1 + deepRecurse(n - 1);
}

// deepRecurse(100000);  // Uncomment: what error?

// Rewrite this without recursion to handle large n

// ============================================================

// Exercise 7.2: Call stack debugging
// Given this crash, what's wrong?
function a_() {
  b_();
}

function b_() {
  c_();
}

function c_() {
  throw new Error('Something broke');
}

// a_();  // What does the stack trace show?

// ============================================================
// DRILL 8: Race Conditions
// ============================================================

// Exercise 8.1: Concurrent mutations
// Is this safe?
let counter = 0;

async function increment() {
  const current = counter;
  await new Promise(r => setTimeout(r, Math.random() * 10));
  counter = current + 1;
}

Promise.all([increment(), increment(), increment(), increment()])
  .then(() => console.log('Final counter:', counter));

// What's the expected value vs actual value?
// Why?

// ============================================================

// Exercise 8.2: Race with shared state
// What's the value of `result`?
let result = '';

async function task(name: string) {
  await new Promise(r => setTimeout(r, Math.random() * 100));
  result += name;
}

Promise.all([task('A'), task('B'), task('C')])
  .then(() => console.log('Result:', result));

// Is result always 'ABC'?
// Can it be 'BCA' or 'CAB'?
// Why?

// ============================================================
// DRILL 9: WeakMap & Memory
// ============================================================

// Exercise 9.1: Preventing memory leaks
// Rewrite this to NOT leak memory
function createListener() {
  const context = { large: new Array(1000000) };
  
  return () => console.log(context.large.length);
}

const listeners = [createListener(), createListener(), createListener()];

// This leaks memory. Fix it using WeakMap or another approach.

// ============================================================

// Exercise 9.2: Garbage collection
// When is `obj` garbage collected?
function test() {
  const obj = { data: 'value' };
  
  const fn = () => console.log(obj);
  
  setTimeout(fn, 10000);
  
  return 'done';
}

test();

// Is obj still in memory after test() returns?
// When can it be garbage collected?

// ============================================================
// DRILL 10: Production Debugging
// ============================================================

// Exercise 10.1: Memory leak analysis
// This is a real memory leak pattern. Find it.
class EventBus {
  subscribers: Function[] = [];
  
  subscribe(callback: Function) {
    this.subscribers.push(callback);
  }
  
  emit(data: any) {
    for (const cb of this.subscribers) {
      cb(data);
    }
  }
  
  // Note: No unsubscribe method
}

const bus = new EventBus();

for (let i = 0; i < 1000; i++) {
  bus.subscribe(() => {
    const context = { id: i, largeData: new Array(10000) };
    console.log('Processing', context.id);
  });
}

// Questions:
// - Where is the memory leak?
// - Why is it a problem?
// - How do you fix it?

// ============================================================

// Exercise 10.2: Production race condition
// This code has a race condition. Find it and explain why it's subtle.
class Cache {
  data: Map<string, any> = new Map();
  
  async get(key: string) {
    if (this.data.has(key)) {
      return this.data.get(key);
    }
    
    const value = await fetchFromDB(key);
    this.data.set(key, value);
    return value;
  }
}

async function fetchFromDB(key: string) {
  return new Promise(r => setTimeout(() => r(`value_${key}`), 100));
}

// Questions:
// - If two requests for the same key happen simultaneously, what's wrong?
// - What's the hidden behavior?
// - How does this cause issues at scale?

// ============================================================

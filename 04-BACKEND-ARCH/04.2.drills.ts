// DRILLS: Backend Architecture Patterns
// NO ANSWERS PROVIDED

// ============================================================
// DRILL 1: Monolith vs Microservices
// ============================================================

// Exercise 1.1: Scaling Decision
/*
Current system: Monolith
- User Service: 50 RPS
- Order Service: 100 RPS
- Payment Service: 10 RPS
- Analytics Service: 840 RPS

Total: 1000 RPS
Single instance: Can handle 1500 RPS

Question:
1. Why can't they scale the monolith?
2. What happens if you add another monolith instance?
3. What fraction is wasted capacity?
4. When should you split into microservices?
*/

// Exercise 1.2: Microservices Overhead
/*
Scenario: Split into 4 microservices

Each service:
- Latency in-process: 1ms
- Latency over network: 100ms

New request flow:
API → User Service → Order Service → Payment Service → Database

Questions:
1. What's the total latency with monolith?
2. What's the total latency with microservices?
3. How many services can you chain before latency is unacceptable?
4. What's the maximum chain depth?
*/

// ============================================================
// DRILL 2: Distributed Tracing
// ============================================================

// Exercise 2.1: Finding the Slow Service
/*
Trace:

API Gateway: 100ms
├─ User Service: 95ms
   └─ Order Service: 90ms
      └─ Payment Service: 85ms
         └─ Database: 80ms

Questions:
1. Which service is slowest?
2. Why does each service add 5ms overhead?
3. If you optimize one service by 50%, how much faster is the whole trace?
4. Where should you focus optimization effort?
*/

// Exercise 2.2: Trace Instrumentation
/*
Code:
async function handleRequest(req) {
  const user = await userService.getUser(req.userId);
  const orders = await orderService.getOrders(req.userId);
  const payment = await paymentService.getPayment(req.userId);
  return { user, orders, payment };
}

Questions:
1. Without tracing, what latencies do you see?
2. How would you know if Payment Service is slow?
3. What trace events would you emit?
4. How would you correlate calls across services?
*/

// ============================================================
// DRILL 3: Resilience Patterns
// ============================================================

// Exercise 3.1: Circuit Breaker State Machine
/*
Initial: CLOSED (healthy)

Event 1: Request fails → count = 1
Event 2: Request succeeds → count = 0
Event 3-5: 3 requests fail → count = 3
Event 6: Threshold hit (3 failures) → OPEN

Circuit: OPEN
- Requests immediately rejected (no call to service)
- After 30s: HALF_OPEN

HALF_OPEN:
- Test request sent
- If succeeds: CLOSED
- If fails: OPEN

Questions:
1. Why open circuit instead of keep retrying?
2. What's the latency difference?
3. How long should the open period be?
4. What error does the user see?
*/

// Exercise 3.2: Bulkhead Isolation
/*
Setup:
- Total threads: 100
- Admin endpoint: 50 threads
- User endpoint: 50 threads

Without bulkhead:
- Admin surge: Uses 90 threads
- User endpoint: 10 threads left
- Result: User requests queue

With bulkhead:
- Admin pool: 60 threads
- User pool: 40 threads
- Admin surge: Uses 60 threads
- User endpoint: 40 threads unaffected

Questions:
1. Why not just increase total threads to 200?
2. What's the cost of bulkhead isolation?
3. How many bulkheads should you create?
4. When does isolation cause inefficiency?
*/

// ============================================================
// DRILL 4: Eventual Consistency
// ============================================================

// Exercise 4.1: Sync vs Async
/*
Option A: Synchronous
POST /orders

Order Service waits for Payment Service
- If payment fails: Order fails
- Latency: Order + Payment (400ms total)

Option B: Asynchronous
POST /orders

Order Service returns immediately
- Payment processed async
- User sees order created
- Payment might fail later

Questions:
1. Which has better latency?
2. Which has better reliability?
3. What happens if payment fails?
4. Can user modify order while payment pending?
5. What's the operational overhead?
*/

// Exercise 4.2: Compensation Pattern
/*
Multi-step transaction:
1. Debit user account
2. Charge payment processor
3. Create order
4. Send confirmation email

If step 3 fails:
- Account already debited
- Payment processor already charged
- Order not created

Need to compensate:
- Refund user account
- Refund payment processor

Questions:
1. What if refund fails?
2. What if email fails but order created?
3. How many states can the system be in?
4. How do you debug partial failures?
*/

// ============================================================
// DRILL 5: Load Balancing Algorithms
// ============================================================

// Exercise 5.1: Choosing Algorithm
/*
Three servers:
- Server A: 2 cores
- Server B: 8 cores
- Server C: 8 cores

Requests: 1000 RPS total

Round-Robin:
- A: 333 RPS
- B: 333 RPS
- C: 334 RPS

Weighted RR (weights 1, 4, 4):
- A: 143 RPS
- B: 429 RPS
- C: 428 RPS

Questions:
1. Which matches capacity better?
2. What's Server A's response time in each case?
3. When would Round-Robin be acceptable?
4. What if Server A is also handling storage I/O?
*/

// Exercise 5.2: Health-Aware Routing
/*
Three servers:
- Server A: Healthy, CPU 20%, weight 1.0
- Server B: Healthy, CPU 50%, weight 1.0
- Server C: Degraded, CPU 95%, weight 0.1

Requests: 1000 RPS

Questions:
1. How many RPS to each server?
2. If Server B fails, what's the redistribution?
3. How fast should LB respond to health changes?
4. What if health check is wrong?
*/

// ============================================================
// DRILL 6: Caching Strategies
// ============================================================

// Exercise 6.1: Cache Expiry
/*
Scenario:
- Cache TTL: 5 minutes
- 1000 concurrent users
- User data changes infrequently

At T=5 minutes, cache expires:
- All 1000 users' cache entries expire simultaneously
- All 1000 hit database
- Database spike

Questions:
1. What's the impact on database?
2. How would you prevent this thundering herd?
3. Should TTL be fixed or variable?
4. What's probabilistic expiration?
*/

// Exercise 6.2: Cache Coherence
/*
Two servers both cache user profile:

Request A: Update user name to "Alice"
- Server 1: Updates cache
- Server 1: Updates database

Request B: Read user profile
- Server 2: Gets old value from cache ("Bob")
- Inconsistency

Questions:
1. How often does this happen?
2. How would you fix cache coherence?
3. Is read-through or write-behind better?
4. What's the cost of perfect coherence?
*/

// ============================================================
// DRILL 7: Cascading Failures
// ============================================================

// Exercise 7.1: Dependency Chain
/*
Service dependency:
API → User Service → Database
API → Order Service → User Service → Database
API → Payment Service → Order Service → User Service → Database

If User Service is slow:
- Direct impact: 10% latency increase
- Order Service: Waits for User → 50% latency increase
- Payment Service: Waits for Order → 100% latency increase

Questions:
1. Why is Payment affected 10× more?
2. How would you break this chain?
3. Can you cache User data?
4. Should you retry or circuit break?
*/

// Exercise 7.2: Resource Contention Cascade
/*
All services use same connection pool (20 connections):

Payment Service: Hangs (20 connections stuck)
- No connections available
- Order Service: Waiting for connection
- User Service: Waiting for connection
- All cascade blocked

Questions:
1. Why is one service blocking others?
2. How would you isolate pools?
3. What if you increase pool to 100?
4. What's the right pool size?
*/

// ============================================================
// DRILL 8: Deployment Strategy
// ============================================================

// Exercise 8.1: Blue-Green Deployment
/*
Blue (current): 10 instances
Green (new): 10 instances (new code)

Switch traffic:
- 100% Blue → 100% Green

If Green has bug:
- Rollback: 100% Green → 100% Blue

Questions:
1. How long is the risky window?
2. What if rollback fails?
3. Can you do partial rollout?
4. What's canary deployment?
*/

// Exercise 8.2: Deployment Failure
/*
Deploy new Order Service:
- 10 instances, rolling update (1 at a time)
- Update 1, 2, 3... all healthy
- Update 4: Service crashes (memory leak in new code)

Automatic rollback?
- Depends on health check
- Takes 30 seconds to detect

Questions:
1. How many bad instances before rollback?
2. How many requests fail?
3. Should deploy be faster or safer?
4. Can you prevent rollout of broken code?
*/

// ============================================================
// DRILL 9: Monitoring & Alerting
// ============================================================

// Exercise 9.1: Alert Thresholds
/*
Service latency metric:
- Normal: 50ms p95
- During peak: 100ms p95
- During failure: 1000ms p95 or timeout

Question:
1. What should alert threshold be?
2. If threshold = 200ms, when do you miss failures?
3. If threshold = 80ms, how many false alarms?
4. How do you tune alert sensitivity?
*/

// Exercise 9.2: Correlation Analysis
/*
Events:
T=10:00 - Payment Service latency increases from 50ms to 100ms
T=10:05 - Order Service latency increases from 50ms to 200ms
T=10:10 - API Gateway latency increases from 10ms to 100ms

Questions:
1. What's the causality?
2. Which service failed first?
3. How would you detect this automatically?
4. What alerts would catch this?
*/

// ============================================================
// DRILL 10: Production Debugging
// ============================================================

// Exercise 10.1: "Requests Slow Every 5 Minutes"
/*
Symptom:
- Every 5 minutes, request latency spikes to 5 seconds for 10 seconds
- All services affected
- Regular pattern

Questions:
1. What's happening every 5 minutes?
2. Is this application code or infrastructure?
3. How would you identify the cause?
4. What's the fix?
*/

// Exercise 10.2: "Silent Data Loss"
/*
Symptom:
- User creates order
- Service returns "Order created"
- Order not in database

Incident occurs:
- After payment processing
- But before database write
- Service crashes
- Compensation doesn't trigger

Questions:
1. Why is order not created?
2. Why doesn't compensation fix it?
3. What's the architectural flaw?
4. How would you design to prevent this?
*/

// ============================================================

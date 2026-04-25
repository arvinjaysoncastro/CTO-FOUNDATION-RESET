// DRILLS: HTTP & Network Deep
// NO ANSWERS PROVIDED
// Only exercises and questions

// ============================================================
// DRILL 1: HTTP/1.1 Sequential Limitations
// ============================================================

// Exercise 1.1: Waterfall Analysis
// You're loading a web page. Analyze the request waterfall:

/*
Timeline (single connection):
0ms:   GET / (HTML)
100ms: Response HTML (100ms)
100ms: GET style.css
200ms: Response CSS (100ms)
200ms: GET main.js
300ms: Response JS (100ms)
300ms: GET /api/data
400ms: Response API (100ms)

Total time: 400ms

Questions:
1. Why can't the browser request CSS before HTML arrives?
2. If you add 2 more domain shards (cdn1, cdn2), estimate new total time
3. What's the maximum theoretical speedup with 3 concurrent connections?
4. Why do real browsers use 6-8 connections per domain?
*/

// ============================================================

// Exercise 1.2: Connection Pooling Impact
// Estimate the latency:

/*
Scenario:
- Connection pool size: 5
- 20 concurrent requests to same service
- Each request takes 100ms
- TCP handshake: 50ms

Question:
1. How many requests must wait for connection reuse?
2. What's the total time for all 20 requests?
3. If requests are CPU-bound (100ms, no I/O), what's the wall-clock time?
4. At what pool size do connection waits become negligible?
*/

// ============================================================
// DRILL 2: HTTP/2 Multiplexing & TCP Head-of-Line
// ============================================================

// Exercise 2.1: Multiplexing Benefit
/*
Compare HTTP/1.1 vs HTTP/2:

HTTP/1.1:
- 10 resources, each 100ms
- Single connection
- Total: 1000ms

HTTP/2:
- 10 resources, each 100ms
- Multiplexed on single connection
- Total: ?

Question:
1. What's the theoretical minimum time for HTTP/2?
2. What's the realistic time (accounting for overhead)?
3. When would HTTP/2 be SLOWER than HTTP/1.1?
*/

// ============================================================

// Exercise 2.2: TCP Head-of-Line Blocking
/*
Scenario: HTTP/2 with 3 multiplexed streams

Stream 1 (1000 bytes): packets [1, 2, 3, 4, 5]
Stream 2 (1000 bytes): packets [6, 7, 8, 9, 10]
Stream 3 (1000 bytes): packets [11, 12, 13, 14, 15]

Network drops packet 3

Questions:
1. Which streams are blocked?
2. Why can't streams 2 and 3 continue?
3. What happens after TCP retransmits packet 3?
4. How long is the stall? (assume 100ms RTT)
5. When would this block be worse in HTTP/2 vs HTTP/1.1?
*/

// ============================================================
// DRILL 3: TCP Slow Start & Cold Performance
// ============================================================

// Exercise 3.1: Slow Start Timeline
/*
Assumptions:
- RTT: 50ms
- MSS: 1460 bytes
- Maximum window: 65535 bytes

TCP slow start:
RTT 0: Send 1 MSS (1460 bytes)
RTT 1: Send 2 MSS (2920 bytes)
RTT 2: Send 4 MSS (5840 bytes)
...

Questions:
1. After how many RTTs is the window ≥ 65535 bytes?
2. What's the elapsed time?
3. If you need to send 1MB, how much is sent in slow start?
4. After slow start completes, how long total to send 1MB?
5. How does this explain why "first visit is slow, second is fast"?
*/

// ============================================================

// Exercise 3.2: Connection Reuse Impact
/*
Service makes 100 HTTP requests to downstream API:
- Warm connection: 10ms per request
- Cold connection: 60ms (TCP handshake 50ms + TLS 10ms)

Scenario A: New connection per request
- 100 × 60ms = 6000ms total

Scenario B: Reuse single connection
- 1 × 60ms + 99 × 10ms = 1050ms total

Scenario C: Reuse connections, but 1 in 50 closes (idle timeout)
- 2 cold connections + 98 warm requests
- 2 × 60ms + 98 × 10ms = 1100ms total

Questions:
1. What's the connection pool size for Scenario C?
2. If idle timeout is 10 seconds, and requests are 1/sec, when does it trigger?
3. What happens on deployment (all connections reset)?
4. How would you monitor for stale connections?
*/

// ============================================================
// DRILL 4: Congestion Control & Performance Variance
// ============================================================

// Exercise 4.1: Why Performance is Non-Deterministic
/*
Same code, same request, different latencies:

Run 1: 100ms
Run 2: 150ms
Run 3: 98ms
Run 4: 500ms (network congestion)

Questions:
1. Are these differences due to application code?
2. What's happening in TCP that causes variance?
3. Why is Run 4 so much slower?
4. How would congestion control algorithms reduce it?
5. At what scale does this become critical?
*/

// ============================================================

// Exercise 4.2: Congestion Window Analysis
/*
Network state changes during a large download:

Time 0-100ms: Light traffic
- Send rate: 1000 packets/sec
- Congestion window (CWND): 100 packets

Time 100-200ms: Heavy traffic (other apps)
- Timeouts detected
- CWND: 50 packets
- Send rate: 500 packets/sec

Time 200-300ms: Traffic cleared
- No timeouts
- CWND: 75 packets
- Send rate: 750 packets/sec

Questions:
1. How long does the download take for 10,000 packets?
2. Why is the increase in CWND gradual, not instant?
3. What's the "additive increase, multiplicative decrease" strategy?
4. At 50ms RTT, what's the actual throughput in each phase?
*/

// ============================================================
// DRILL 5: DNS Resolution & Caching
// ============================================================

// Exercise 5.1: DNS Cache Miss Impact
/*
Scenario: Service makes requests to multiple backends

Service A: api.example.com
Service B: db.example.com
Service C: cache.example.com

TTL for all: 60 seconds

Requests per second:
- Service A: 500 RPS
- Service B: 1000 RPS
- Service C: 100 RPS

Questions:
1. If every 60 seconds all entries expire, how many DNS queries are sent?
2. Average DNS query latency: 100ms. Impact on throughput?
3. What happens if DNS server is slow (500ms per query)?
4. How would you detect a DNS resolution bottleneck?
5. What's the tradeoff between high and low TTL?
*/

// ============================================================

// Exercise 5.2: DNS Poisoning Scenario
/*
Events:
10:00 AM: Database migrated from IP 10.0.0.1 to 10.0.0.2
10:00:01 AM: DNS server updated
10:00:02 AM: Service queries DNS, gets 10.0.0.2 (new IP)
10:00:03 AM: Service caches for 5 minutes locally
10:05:00 AM: Local cache expires, Service queries again

Problem: Another service cached the old IP at 10:00:01

Questions:
1. Until when is the other service hitting dead database?
2. What errors would users see?
3. How would you debug this?
4. What's the fix?
5. How could this be prevented?
*/

// ============================================================
// DRILL 6: Load Balancing Bias
// ============================================================

// Exercise 6.1: Round-Robin Doesn't Equal Load
/*
Load balancer: Round-robin to 3 servers

Actual server performance:
- Server A: 5ms/request (fast)
- Server B: 50ms/request (slow)
- Server C: 50ms/request (slow)

100 requests arrive:
1 → A
2 → B
3 → C
4 → A
5 → B
...

Questions:
1. How many requests is each server handling simultaneously at steady state?
2. Is Server A overloaded despite "balanced" distribution?
3. What's the average response time per user?
4. How would you detect this imbalance?
5. What algorithm would fix it?
*/

// ============================================================

// Exercise 6.2: Sticky Sessions & Cascading Failure
/*
Setup:
- 10 backend servers
- 1000 concurrent clients
- Sticky sessions (client → same server)
- Each server handles 100 clients

Failure:
- Server 1 dies
- Its 100 clients fail immediately

Then:
- 100 clients reconnect to other servers
- Now Server 2 has 200 clients (was 100)
- Server 2 becomes slow
- Some Server 2 clients timeout
- They reconnect to Server 3
- Cascading failure

Questions:
1. Why is sticky sessions a risk factor?
2. How long until system fully fails?
3. What would happen with random routing instead?
4. What's the solution?
*/

// ============================================================
// DRILL 7: Connection Exhaustion
// ============================================================

// Exercise 7.1: Pool Starvation
/*
Setup:
- API Gateway maintains connection pool to backend
- Pool size: 100
- Backend can handle 100 connections

Request surge: 200 requests arrive simultaneously

Questions:
1. How many requests can be processed?
2. What happens to request 101-200?
3. What's their latency?
4. If each request takes 500ms, how long does request 200 take?
5. What cascades from this delay?
*/

// ============================================================

// Exercise 7.2: Leak Detection
/*
Scenario: Service has a connection leak

Day 1: Connections used: 50/100
Day 2: Connections used: 75/100
Day 3: Connections used: 95/100
Day 4: "Connection pool exhausted" errors

Questions:
1. What's causing connections not to return to pool?
2. Why does it take 4 days to fail?
3. How would you trace which code is leaking?
4. What's the fix?
5. How would you prevent this in future?
*/

// ============================================================
// DRILL 8: Idle Timeout Cascades
// ============================================================

// Exercise 8.1: The 60-Second Problem
/*
Setup:
- Backend idle timeout: 60 seconds
- Load balancer has 1000 idle connections
- All created at T=0

At T=60 seconds:
- Backend closes all connections
- Load balancer doesn't know yet
- Next request uses stale connection

Questions:
1. What error does the request get?
2. How does the LB recover?
3. What's the latency impact?
4. At scale, how many requests are affected?
5. How would you coordinate timeout cleanup?
*/

// ============================================================

// Exercise 8.2: The Thundering Herd
/*
Setup:
- 100 backend servers
- All have 60-second idle timeout
- Service has 10,000 idle connections (100 per server)

At T=60s:
- 100 servers simultaneously close 10,000 connections
- Service's next 10,000 requests fail (stale connections)

Recovery:
- Service tries to create 10,000 new connections
- 10,000 × 50ms TCP handshakes needed

Questions:
1. How many simultaneous TCP handshakes?
2. Does the system recover?
3. What's the total downtime?
4. How would you mitigate this?
5. What monitoring would alert you to this?
*/

// ============================================================
// DRILL 9: Protocol Selection
// ============================================================

// Exercise 9.1: HTTP vs WebSocket
/*
Use case: Real-time collaboration editor

Option A: HTTP polling
- Poll every 100ms
- Average 500 RPS

Option B: WebSocket
- Persistent connection
- Same 500 RPS data

Questions:
1. Bandwidth comparison?
2. Latency comparison?
3. Server resource comparison (connections, memory)?
4. Which scales better?
5. What's the tradeoff?
*/

// ============================================================

// Exercise 9.2: HTTP/1.1 vs HTTP/2 vs HTTP/3
/*
Service characteristics:
- 100 requests per user session
- Average 50ms latency per request
- Mobile clients (RTT 100ms)
- 2% packet loss

Questions:
1. Which protocol is fastest?
2. Which has best latency variance?
3. Which is most bandwidth efficient?
4. Which has best mobile performance?
5. When should you use each?
*/

// ============================================================
// DRILL 10: Production Debugging
// ============================================================

// Exercise 10.1: "Request Hangs After 30 Seconds"
/*
Symptom:
- All requests succeed within 30 seconds
- After 30 seconds, requests hang indefinitely
- Restart service fixes it

Questions:
1. What component has a 30-second limit?
2. What's the bug?
3. How do you debug this?
4. Is it DNS, TCP, HTTP, or application-level?
*/

// ============================================================

// Exercise 10.2: "Slow on First Access, Fast on Second"
/*
Symptom:
- First request to new service: 500ms
- Second request: 50ms
- Subsequent requests: 50ms

Questions:
1. What's happening on first request?
2. What's being cached?
3. Is this DNS, TCP slow start, connection, or application?
4. How would you measure which part is slow?
5. How would you optimize it?
*/

// ============================================================

// DRILLS: Database Deep Design & Optimization
// NO ANSWERS PROVIDED
// Only exercises and questions

// ============================================================
// DRILL 1: Disk I/O & Sequential vs. Random
// ============================================================

// Exercise 1.1: I/O Latency Predictions
/*
SSD specs:
- Sequential read: 3000 MB/s
- Random read: 50 MB/s
- Random I/O latency: 10ms

Query 1: SELECT * FROM logs
Result: 10GB table, sequential scan
Expected time: ?

Query 2: SELECT * FROM logs WHERE id = 12345
(Full index scan, index is cold)
Expected: 1M random I/Os
Expected time: ?

Query 3: Same as Query 2, but index is warm (in RAM)
Index lookup: 2 I/Os
Expected time: ?

Questions:
1. Why is Query 1 so much faster?
2. Why does cold vs warm cache matter so much?
3. At what table size does random access become unusable?
*/

// ============================================================

// Exercise 1.2: Buffer Pool Management
/*
Scenario:
- Buffer pool size: 1GB
- Page size: 8KB
- Working set (active data): 2GB

Query pattern:
- 1000 queries/sec
- Each query reads 10 pages
- Pages are uniformly random across 2GB

Questions:
1. How many page faults (misses) per second?
2. What's the I/O latency per query?
3. If we increase buffer pool to 2GB, what happens?
4. What's the "sweet spot" for buffer pool size?
5. Why not make buffer pool as large as possible?
*/

// ============================================================
// DRILL 2: Indexing Strategy
// ============================================================

// Exercise 2.1: Index Selection
/*
Table: orders
- id (PK, 8 bytes)
- customer_id (8 bytes)
- order_date (8 bytes)
- total (8 bytes)
- 100M rows

Query 1: SELECT * FROM orders WHERE customer_id = 5
Query 2: SELECT * FROM orders WHERE order_date > '2024-01-01'
Query 3: SELECT * FROM orders WHERE customer_id = 5 AND order_date > '2024-01-01'

Proposed indexes:
A. Index on customer_id
B. Index on order_date
C. Index on (customer_id, order_date)
D. Index on (order_date, customer_id)

Questions:
1. Which index for each query?
2. Can one index serve all three queries?
3. What's the cost of adding all indexes to writes?
4. At 10k inserts/sec, how much write amplification?
*/

// ============================================================

// Exercise 2.2: Covering Indexes vs. Regular Indexes
/*
Query: SELECT customer_id, total FROM orders WHERE order_date > '2024-01-01'
Result: 1M matching rows

Option A: Index on order_date
- Lookup: Find rows by order_date
- Fetch table: 1M row lookups to get customer_id, total
- I/Os: 1000 (index) + 1M (table)

Option B: Covering index on (order_date, customer_id, total)
- Lookup: Find rows by order_date, all columns in index
- I/Os: 1000 (index only)

Questions:
1. What's the time difference?
2. What's the index size difference?
3. What's the write cost difference?
4. When would you use covering vs regular?
5. Can you have too many covering indexes?
*/

// ============================================================
// DRILL 3: Transactions & Locking
// ============================================================

// Exercise 3.1: Transaction Isolation Levels
/*
Initial state: account[1].balance = 100

Transaction A (starts at T=0):
T=0: BEGIN
T=1: SELECT balance FROM account WHERE id = 1 (reads 100)
T=5: UPDATE account SET balance = balance + 50 WHERE id = 1 (calculates 150)
T=6: COMMIT

Transaction B (starts at T=2):
T=2: BEGIN
T=3: SELECT balance FROM account WHERE id = 1 (reads ?)
T=4: UPDATE account SET balance = balance - 30 WHERE id = 1
T=7: COMMIT

Depending on isolation level:

Dirty Read:
- B reads A's uncommitted change?

Read Committed:
- B reads committed value?
- Final balance?

Repeatable Read:
- B reads snapshot value?
- Final balance?

Questions:
1. At each isolation level, what does B see at T=3?
2. What's the final balance at each level?
3. What's the performance cost of each?
*/

// ============================================================

// Exercise 3.2: Deadlock Scenario
/*
Transaction A:
T=0: UPDATE users SET age = 30 WHERE id = 1 (locks row 1)
T=1: Try to UPDATE users SET age = 30 WHERE id = 2 (waiting)

Transaction B:
T=1: UPDATE users SET age = 25 WHERE id = 2 (locks row 2)
T=2: Try to UPDATE users SET age = 25 WHERE id = 1 (waiting)

Questions:
1. What happens at T=2?
2. Which transaction gets aborted?
3. What error does the application see?
4. How does the application recover?
5. What's the latency impact?
6. How would you prevent this?
*/

// ============================================================
// DRILL 4: Query Execution & Joins
// ============================================================

// Exercise 4.1: Join Algorithm Selection
/*
Query: SELECT * FROM customers c
       JOIN orders o ON c.id = o.customer_id
       WHERE c.country = 'US'

Data:
- customers: 1M total, 100K in US
- orders: 10M total

Execution plan options:

Plan A: Nested loop
- Find 100K US customers
- For each customer: find their orders (index lookup)
- 100K × 10 orders = 1M lookups

Plan B: Hash join
- Build hash table of US customers: 100K
- Scan all orders, lookup customer in hash
- 10M scans × 100μs = 1 second

Plan C: Sort-merge
- Sort customers by ID: 100K × log(100K) comparisons
- Sort orders by customer_id (already sorted)
- Merge: O(N + M)

Questions:
1. Which is fastest?
2. What's the time for each?
3. What index would help most?
4. How does result selectivity affect the choice?
*/

// ============================================================

// Exercise 4.2: Expensive Query Debugging
/*
Query: SELECT COUNT(*) FROM products WHERE category = 'electronics'

Slow log shows: 5 seconds to execute

Explain plan shows:
- Full table scan: 50M rows
- 2.5 million pages to read
- CPU: 1 second, I/O: 4 seconds

Questions:
1. Why is this slow?
2. What index would help?
3. Would an index on category fix it?
4. Is the problem the query or the database?
5. What else could be causing I/O to dominate?
*/

// ============================================================
// DRILL 5: Replication & Consistency
// ============================================================

// Exercise 5.1: Replication Lag Cascade
/*
Scenario:
- Primary DB in DC1
- Secondary DB in DC2 (100ms network latency)
- Replication lag: 50ms average

Request A: Write user profile
- Primary: Immediate (1ms)
- Secondary: Available after 50ms

Request B (arrives 30ms later): Read user profile
- LB routes to secondary (for load balancing)
- Sees old data!

Questions:
1. How often does this happen?
2. What's the impact?
3. If secondary lags 500ms instead, what breaks?
4. How would you detect this?
5. What's the architectural fix?
*/

// ============================================================

// Exercise 5.2: Split Brain Scenario
/*
Setup:
- Primary in DC1
- Secondary in DC2
- Network partition occurs

DC1 (Primary):
- Accepts writes: rows A, B, C
- Replication blocked
- Primary continues: 1000 writes/sec

DC2 (Secondary):
- Network down
- Stale (100 rows behind)
- Operator: Promotes secondary to primary (to restore service)

After 30 seconds, network heals:
- DC1 primary: 30,000 new rows
- DC2 promoted primary: 30 rows different from DC1

Questions:
1. How do you merge the data?
2. Is data loss acceptable?
3. Which primary wins?
4. What's the impact on consistency?
5. How do you prevent this?
*/

// ============================================================
// DRILL 6: Connection Pools & Resource Management
// ============================================================

// Exercise 6.1: Connection Pool Sizing
/*
Scenario:
- Application: 1000 requests/sec
- Average query time: 50ms
- Connection pool size: N

Questions:
1. What's the minimum N to handle 1000 RPS?
2. What happens if N is too small?
3. What happens if N is too large?
4. How would you measure optimal N?
5. What's the difference between connections in-use and connections waiting?
*/

// ============================================================

// Exercise 6.2: Connection Leak Detection
/*
Metric collection (every minute):
T=0: Active connections: 10/50
T=1: Active connections: 15/50
T=2: Active connections: 20/50
T=3: Active connections: 30/50
T=4: Active connections: 40/50
T=5: Active connections: 50/50 (FULL)

Questions:
1. Where's the leak?
2. How much data is leaking per minute?
3. What's causing the leak?
4. How would you trace it?
5. If you restart, how long until it happens again?
*/

// ============================================================
// DRILL 7: Slow Query Investigation
// ============================================================

// Exercise 7.1: Analyzing Slow Logs
/*
Slow query:
Query: SELECT * FROM users WHERE email = 'test@example.com'
Execution time: 2 seconds
Rows examined: 5M
Rows returned: 1

Questions:
1. Why does this examine 5M rows?
2. What's the actual problem?
3. Would adding index on email fix it?
4. What's the actual query plan?
5. Why does database choose to scan instead of index?
*/

// ============================================================

// Exercise 7.2: N+1 Query Problem
/*
Code:
const users = await db.query('SELECT * FROM users LIMIT 100');
for (const user of users) {
  const orders = await db.query('SELECT * FROM orders WHERE user_id = ?', [user.id]);
  user.orders = orders;
}

Questions:
1. How many queries?
2. What's the latency if each query is 10ms?
3. How would you optimize?
4. What's the difference between this and a JOIN?
5. Why do ORMs make this mistake common?
*/

// ============================================================
// DRILL 8: Caching Strategy
// ============================================================

// Exercise 8.1: Cache Invalidation Problem
/*
Query: SELECT * FROM products WHERE category_id = 5

With cache:
1. Query cache stores result
2. Result cached for 5 minutes
3. Admin updates category data
4. Queries still see old cached data for 5 minutes

Questions:
1. When does stale cache cause problems?
2. How do you invalidate cache on update?
3. What's the cost of cache invalidation?
4. When is it better to not use cache?
*/

// ============================================================

// Exercise 8.2: Thundering Herd After Cache Miss
/*
Scenario:
- Cache stores expensive query result (company stats)
- Cache TTL: 1 hour
- Every minute, 10,000 requests ask for same data (cache hit)
- At T=3600, cache expires

T=3600: All 10,000 requests miss cache
All hit database simultaneously with same expensive query

Questions:
1. What happens to database?
2. How is this different from normal traffic?
3. What's the impact?
4. How would you prevent this?
5. Is probabilistic cache expiration a solution?
*/

// ============================================================
// DRILL 9: Scaling Strategies
// ============================================================

// Exercise 9.1: Sharding Decision
/*
Single database:
- 100M users
- 1TB data
- Growing at 1TB/month
- Query latency: 50ms (becoming 100ms as data grows)

Option A: Vertical scaling (larger server)
- Costs more but limits: eventually too slow

Option B: Horizontal scaling (sharding by user_id)
- Split 100M users across 4 databases
- 25M users per database
- Lower latency

Questions:
1. What's the performance improvement?
2. What's the complexity cost?
3. When should you start sharding?
4. What are the sharding pitfalls?
5. Can you shard without downtime?
*/

// ============================================================

// Exercise 9.2: Read Replica Scaling
/*
Single primary:
- Handles 1000 writes/sec
- Handles 10,000 reads/sec
- Primary saturated

Solution: Add read replicas
- Primary: Handles 1000 writes/sec
- Replica 1: Handles 10,000 reads/sec
- Replica 2: Handles 10,000 reads/sec

Questions:
1. How many replicas do you need?
2. What's the replication lag impact?
3. What reads fail if replica is down?
4. Can you write to replicas?
5. What happens during Primary failure?
*/

// ============================================================
// DRILL 10: Production Debugging
// ============================================================

// Exercise 10.1: "Queries Slow at 2AM"
/*
Symptom: Every night at 2:15 AM, queries slow to 5 seconds for 1 minute
This repeats every 24 hours at same time

Pattern:
- 2:00 AM: Backup job starts (full table scan of 1TB)
- 2:15 AM: Queries become slow

Questions:
1. What's causing this?
2. Why does it happen at exactly 2:15?
3. How do you detect this automatically?
4. What's the fix?
*/

// ============================================================

// Exercise 10.2: "Cascade After Deploy"
/*
Symptom: After deploying code, database query time increases 100×
Users report 30-second timeouts
Revert deploy: Latency returns to normal

Investigation:
- New code added index on 'status' column
- Table has 1B rows
- Index creation: Full table scan + sort

Questions:
1. Why does new index cause slow queries?
2. Why is it 100× slower, not just slower?
3. How long to build the index?
4. How would you avoid this?
5. Is deploying with index a bad strategy?
*/

// ============================================================

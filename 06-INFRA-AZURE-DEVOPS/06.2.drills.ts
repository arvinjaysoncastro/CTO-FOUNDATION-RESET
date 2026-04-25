// DRILLS: Infrastructure & Kubernetes
// NO ANSWERS PROVIDED

// Exercise 1.1: Container Layering
/*
Dockerfile:
FROM node:18                 # Layer 1: base image
RUN apt-get update && ... #  Layer 2: OS deps
COPY package.json .          # Layer 3: package.json
RUN npm install              # Layer 4: packages
COPY . .                      # Layer 5: app code
CMD ["node", "app.js"]       # Layer 6: command

Scenario: Change app.js (one line)

Questions:
1. Which layers are rebuilt?
2. Which layers are reused?
3. How long is rebuild?
4. Can you optimize this Dockerfile?
*/

// Exercise 2.1: Pod Scheduling
/*
Cluster:
- Node A: 4 CPU, 8GB RAM
- Node B: 4 CPU, 8GB RAM

Running pods:
- Node A: 2 pods × 1.5 CPU, 2GB RAM each = 3 CPU, 4GB used
- Node B: 1 pod × 3 CPU, 5GB RAM = 3 CPU, 5GB used

New pod: requests 1.5 CPU, 2GB RAM

Questions:
1. Where does scheduler place new pod?
2. What if request is 2 CPU, 3GB?
3. What if pod uses more than requested?
4. Can you over-subscribe cluster?
*/

// Exercise 3.1: Rolling Deployment Issues
/*
Old deployment: 10 pods v1.0
New deployment: Start 10 pods v2.0 (one at a time)

Issue: v2.0 has bug that crashes after 5 minutes

Timeline:
T=0: Start pod1 v2.0 (1 v2.0, 10 v1.0)
T=30: Start pod2 v2.0 (2 v2.0, 9 v1.0)
T=60: pod1 v2.0 crashes
T=90: pod2 v2.0 crashes

Questions:
1. How many pods are crashing?
2. Can you rollback?
3. Should you use blue-green instead?
4. What's the recovery time?
*/

// Exercise 4.1: Resource Requests
/*
Pod specification:
requests:
  cpu: 500m
  memory: 512Mi
limits:
  cpu: 1000m
  memory: 1Gi

Scenarios:

A: Pod uses 600m CPU
   What happens?
   
B: Pod uses 600m CPU and 1.2Gi RAM
   What happens?
   
C: 10 pods on node with 8 CPU, all using 600m
   What happens?

Questions:
1. Which scenarios are safe?
2. Which cause issues?
3. How do you choose requests?
*/

// Exercise 5.1: Node Failure
/*
10 pods running on Node 1
Node 1 loses network connection

Kubernetes default behavior:
- Wait 5 minutes for heartbeat
- Mark node NotReady
- Start draining pods

Questions:
1. What happens to running requests?
2. How many requests fail?
3. Can you detect faster?
4. What's the SLA impact?
*/

// Exercise 6.1: Blue-Green Deployment
/*
Blue (v1.0): 10 pods, receiving traffic
Green (v2.0): 10 pods, ready, not receiving traffic

Switch procedure:
1. Change service selector to green
2. Monitor for errors
3. If errors: Change selector back to blue

Questions:
1. How long is the risky window?
2. What if green has critical bug?
3. Can you do instant rollback?
4. How would you split traffic (canary)?
*/

// Exercise 7.1: Configuration Drift
/*
Production setup (desired):
- 10 pods with image app:v1.0
- Environment: RELEASE=stable
- Resource limit: 512MB

Actual state (what's running):
- 8 pods with image app:v1.0
- 1 pod with app:v0.9 (manual edit)
- 1 pod with manual env var added
- Resource limits vary

Questions:
1. How does this happen?
2. What's the impact?
3. How do you prevent it?
4. How do you detect it?
*/

// Exercise 8.1: Observability
/*
Service A calls Service B
Request takes 1 second (users complain)

Where's the slowness?

Without tracing:
- All you know: Total time 1 second
- Which service is slow?

With tracing:
- Service A: 200ms
- Network: 50ms
- Service B: 600ms
- Network: 150ms

Questions:
1. Which service should you optimize?
2. How many services do you need tracing?
3. What's the sampling rate?
4. How much overhead is acceptable?
*/

// Exercise 9.1: Scaling Decision
/*
Service has 5 pods
Average CPU: 30%
Peak CPU: 80%

Options:
A: Add 2 more pods (now 7 total)
B: Increase pod resource limits
C: Optimize code

Questions:
1. Which reduces peak CPU most?
2. Which is fastest to deploy?
3. Which is most cost-effective?
4. When should you scale?
*/

// Exercise 10.1: Deployment Strategy
/*
3 strategies:

A: Rolling deployment (gradual)
  - Time: 30 minutes (gradual rollout)
  - Rollback: Can't (v1 pods killed)
  - Risk: Issues discovered gradually

B: Blue-green deployment (instant switch)
  - Time: 1 minute (switch load balancer)
  - Rollback: Instant (switch back)
  - Risk: All traffic switches at once
  - Cost: 2× infra while both running

C: Canary deployment (traffic split)
  - Time: 1 minute initial, gradual increase
  - Rollback: Fast (reduce canary traffic)
  - Risk: Low (small subset)
  - Cost: Moderate

Questions:
1. Which for critical services?
2. Which for new features?
3. Which for emergency hotfixes?
4. Can you combine strategies?
*/

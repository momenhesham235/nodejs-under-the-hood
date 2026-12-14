# 02 — Event Loop vs Thread Pool

## Overview

This lesson investigates how Node.js handles a CPU-intensive cryptographic operation and why using an asynchronous API can keep the main JavaScript thread responsive.

We compare:

- **Sync:** `crypto.pbkdf2Sync()` performs the PBKDF2 operation synchronously on the main JavaScript thread.
- **Async:** `crypto.pbkdf2()` uses an asynchronous implementation that runs the PBKDF2 work through the libuv Thread Pool.

We then run multiple asynchronous jobs to observe how Thread Pool contention differs from Event Loop blocking.

## Learning Objectives

By completing this lesson, you should understand:

- The difference between synchronous and asynchronous PBKDF2 APIs.
- Why `pbkdf2Sync()` can block unrelated HTTP requests.
- Why `pbkdf2()` can keep the Event Loop responsive while the hash is running.
- What the libuv Thread Pool does and why its capacity is limited.
- Why an asynchronous operation can still consume CPU and take a similar amount of time.
- The difference between Worker Threads and the libuv Thread Pool.
- How to compare endpoint response times without confusing total request time with CPU execution time.

## Scenario

Imagine a football booking platform. A request triggers an expensive cryptographic operation while other users are browsing pitches or checking whether the API is healthy.

If the operation runs synchronously on the main JavaScript thread, unrelated requests may wait. If the operation uses an asynchronous API backed by the libuv Thread Pool, the main thread can continue processing other JavaScript callbacks while the native work runs.

## Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `GET /api/health` | Check server responsiveness |
| `GET /api/debug/thread-pool/sync` | Run PBKDF2 synchronously |
| `GET /api/debug/thread-pool/async` | Run PBKDF2 asynchronously |

The service used for this experiment configures PBKDF2 with `800,000` iterations. Timings vary by machine and system load.

## Architecture

The lesson uses the existing Express structure:

- **Routes:** Register the debug endpoints.
- **Controllers:** Handle requests and responses.
- **Services:** Run the synchronous or asynchronous PBKDF2 operation.
- **libuv Thread Pool:** Executes the asynchronous PBKDF2 work outside the main JavaScript thread.

No Worker Thread is created by this lesson's Async endpoint. The asynchronous crypto API already provides the execution strategy used for this operation.

## Experiments and Observations

The following are approximate observations from a local experiment, not results from a controlled benchmark.

| Experiment | Hash response time | Health response during workload |
| :--- | ---: | ---: |
| Sync PBKDF2 | ~508 ms | ~473 ms |
| Async PBKDF2 | ~542 ms | ~3 ms |

The hash duration was similar in both cases, but the Health endpoint behaved very differently.

### Sync PBKDF2

1. The request enters the route and starts `pbkdf2Sync()`.
2. The main JavaScript thread remains occupied until the operation finishes.
3. Other JavaScript callbacks on that thread cannot run during this blocking period.
4. The Health request therefore experiences increased latency if it arrives during the synchronous operation.

### Async PBKDF2

1. The request starts `pbkdf2()`.
2. The PBKDF2 operation is carried out asynchronously through the libuv Thread Pool.
3. The main JavaScript thread can continue handling other requests and callbacks.
4. The Health request can respond quickly while the hash is still running.

**Interpretation:** The key improvement is responsiveness, not necessarily a faster hash calculation.

### Multiple Async Jobs

In one local test, five Async PBKDF2 requests were launched concurrently:

- Four requests completed in approximately `646–707 ms`.
- The fifth completed in approximately `1,158 ms`.
- The Health request completed in approximately `17 ms`.

This is consistent with a limited Thread Pool: some jobs may wait for an available worker thread, while the Event Loop remains responsive.

These timings are specific to one run. They should not be treated as fixed performance guarantees.

## Root Cause

Node.js executes JavaScript callbacks on its main JavaScript thread. A synchronous CPU-intensive operation such as `pbkdf2Sync()` occupies that thread until it returns.

The asynchronous `pbkdf2()` API uses the libuv Thread Pool for the PBKDF2 work. This allows the main JavaScript thread to process other callbacks while the operation is running.

However, the Thread Pool has limited capacity. A large number of operations that depend on it can queue up and delay one another or other operations that also use the pool.

## Important Distinctions

### Event Loop Blocking

The main JavaScript thread is busy executing synchronous JavaScript or another blocking operation. Other JavaScript callbacks must wait.

### Thread Pool Contention

The main JavaScript thread may remain responsive, but work assigned to the limited libuv Thread Pool may wait for an available thread.

### Async Does Not Mean “No CPU”

`pbkdf2()` still performs CPU-intensive work. Async means the operation can be carried out without synchronously blocking the main JavaScript thread; it does not mean the CPU is idle.

### Not Every Async API Uses the Thread Pool

The execution strategy depends on the API. Typical network socket I/O generally relies on operating-system facilities rather than assigning one libuv Thread Pool thread to each connection.

## Solution and Practical Guidance

- Prefer an appropriate asynchronous API over its synchronous counterpart inside request handlers.
- Use Worker Threads when suitable CPU-intensive JavaScript would otherwise block the main thread.
- Apply concurrency limits when many expensive operations may run simultaneously.
- Investigate Thread Pool contention before changing `UV_THREADPOOL_SIZE`; increasing it is not automatically a solution and may increase CPU contention.
- Measure the actual bottleneck before choosing an optimization.

## Reproduce the Experiments

Start the application:

```bash
pnpm dev
```

Measure the baseline Health endpoint:

```bash
curl -s -o /dev/null \
  -w "HTTP: %{http_code}\nTime: %{time_total}s\n" \
  http://localhost:3000/api/health
```

Run the synchronous endpoint:

```bash
curl -s \
  -w "\nHTTP: %{http_code}\nTime: %{time_total}s\n" \
  http://localhost:3000/api/debug/thread-pool/sync
```

Run the asynchronous endpoint:

```bash
curl -s \
  -w "\nHTTP: %{http_code}\nTime: %{time_total}s\n" \
  http://localhost:3000/api/debug/thread-pool/async
```

To compare responsiveness, start the workload request and then issue a Health request while the workload is running. For repeatable overlap, use a small script that starts the workload request, waits briefly, then sends the Health request and records both total durations.

To explore contention, launch multiple Async requests concurrently and compare their completion times with the Health response. Keep in mind that client-side total time includes request handling, scheduling, and communication—not only the hash computation.

## Limitations of the Measurements

- Timings vary with hardware, operating-system scheduling, connection setup, and system load.
- A short delay before sending Health makes overlap more likely but does not guarantee overlap in every run.
- Total client request time is not the same as service-side computation time.
- A fast Health response does not prove that the Thread Pool is idle; the Health route may not need the pool.
- Repeat experiments and compare several runs before drawing broader performance conclusions.

## Key Takeaways

1. `pbkdf2Sync()` blocks the main JavaScript thread while the operation runs.
2. `pbkdf2()` uses an asynchronous implementation backed by the libuv Thread Pool, allowing the Event Loop to continue processing other work.
3. Async does not automatically make the computation faster or eliminate CPU usage.
4. A busy Thread Pool can delay pool-dependent operations without necessarily blocking the Event Loop.
5. Worker Threads and the libuv Thread Pool solve different execution problems.

**The key question is not simply “Does this use CPU?” It is “Where does the work execute, and what resource becomes the bottleneck?”**

## Related Lesson

- [01 — Event Loop Blocking](./01-Event-Loop-Blocking.md): synchronous CPU-intensive JavaScript and Worker Threads.

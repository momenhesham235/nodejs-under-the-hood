# 01 — Event Loop Blocking

## Overview

This lesson demonstrates how CPU-intensive synchronous JavaScript can block Node.js's main JavaScript thread and delay unrelated HTTP requests.

We compare two approaches:

- **Bad Code:** Run CPU-intensive work synchronously on the main thread.
- **Good Code:** Move CPU-intensive work to a Worker Thread.

## Learning Objectives

By completing this lesson, you should understand:

- Why synchronous CPU-intensive work blocks the Event Loop.
- Why unrelated HTTP requests can become slower.
- How to measure endpoint response times.
- How Worker Threads help preserve the responsiveness of a Node.js server.
- Why moving work to a Worker Thread does not necessarily make the computation itself faster.

## Scenario

Imagine a football booking platform. A user requests an expensive report while other users browse available pitches.

If report generation blocks the main JavaScript thread, health checks and other API requests may be delayed—even when those requests do not depend on the report.

## Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Measure server responsiveness |
| `GET /api/debug/blocking` | Demonstrate synchronous CPU blocking |
| `GET /api/debug/good` | Execute CPU-intensive work in a Worker Thread |

## Architecture

The lesson follows a structured Express architecture:

- **Routes:** Define the HTTP endpoints.
- **Controllers:** Handle requests and responses.
- **Services:** Contain the computation and execution logic.
- **Workers:** Execute CPU-intensive JavaScript away from the main JavaScript thread.

## Observations

The following measurements were observed during local experiments. They are illustrative, not results from a controlled benchmark.

| Experiment | Observed response time |
|---|---:|
| Health endpoint baseline | 0.044 s |
| Blocking endpoint | 5.038 s |
| Health request during blocking experiment | 3.581 s |
| Worker endpoint | 5.354 s |
| Health request during Worker execution | 0.013 s |

The health request during the blocking experiment was delayed, while the health request during Worker execution remained responsive.

The Worker endpoint took slightly longer than the configured CPU workload because its total response time also includes Worker startup, communication, and request handling.

## Root Cause

Node.js executes JavaScript callbacks on its main JavaScript thread. While synchronous CPU-intensive JavaScript is running on that thread, other JavaScript callbacks cannot execute until the current work yields.

Consequently, even lightweight HTTP requests can experience increased latency.

## Solution

Use a Worker Thread when suitable CPU-intensive JavaScript work would otherwise block the main thread.

A Worker Thread does not eliminate CPU or memory costs. Under high concurrency, creating a new Worker for every request may be inefficient; a bounded Worker pool or a background-job architecture may be more appropriate.

Asynchronous I/O and CPU-intensive JavaScript are different problems. Not every asynchronous operation needs a Worker Thread.

## Reproduce the Experiments

Start the application:

```bash
pnpm dev
```

Check the baseline:

```bash
curl -s -o /dev/null \
  -w "HTTP: %{http_code}\nTime: %{time_total}s\n" \
  http://localhost:3000/api/health
```

Measure the blocking endpoint:

```bash
curl -s \
  -w "\nHTTP: %{http_code}\nTime: %{time_total}s\n" \
  http://localhost:3000/api/debug/blocking
```

Measure the Worker endpoint:

```bash
curl -s \
  -w "\nHTTP: %{http_code}\nTime: %{time_total}s\n" \
  http://localhost:3000/api/debug/good
```

To observe responsiveness, send a health request from a second terminal while each CPU workload is running.

## Key Takeaway

**The goal of a Worker Thread is not automatically to make CPU work faster. It is to keep CPU-intensive JavaScript from blocking the main JavaScript thread.**

Measure first, identify the bottleneck, and choose the appropriate execution strategy.
# Dependencies

This document explains the dependencies used by Node.js Under the Hood and the purpose of each one.

The project uses pnpm to manage packages and the lockfile.

## Runtime Dependencies

| Package | Purpose |
|---|---|
| `express` | HTTP server framework for defining routes, handling requests, and sending responses |

## Development Dependencies

| Package | Purpose |
|---|---|
| `typescript` | Compiles TypeScript source code into JavaScript |
| `@types/node` | TypeScript declarations for Node.js APIs |
| `@types/express` | TypeScript declarations for Express |

Nodemon is also used in the development workflow to restart the application when watched files change. In this project, it has been installed globally rather than as a project dependency.

## Built-in Node.js Modules

The project uses built-in Node.js modules where appropriate. These do not need to be installed through pnpm.

| Module | Purpose |
|---|---|
| `node:worker_threads` | Runs JavaScript in separate threads, useful for CPU-intensive workloads |
| `node:perf_hooks` | Measures elapsed time and supports performance instrumentation |

Additional built-in modules may be introduced in future lessons.

## Package Management

Install project dependencies:

```bash
pnpm install
```

Add a runtime dependency:

```bash
pnpm add package-name
```

Add a development dependency:

```bash
pnpm add -D package-name
```

Build the TypeScript project:

```bash
pnpm build
```

## Dependency Principles

- Prefer Node.js built-in APIs when they fit the requirement.
- Add third-party packages only when they provide a clear benefit.
- Keep the lockfile committed so installations can reproduce the resolved dependency tree.
- Document important dependencies and the reasons they are used.
- Avoid adding packages solely to solve problems already handled well by the runtime.

## Lesson 01 — Event Loop Blocking

The Event Loop Blocking lesson uses `node:worker_threads` to demonstrate how CPU-intensive JavaScript can run without blocking the main JavaScript thread.

No additional package is required for Worker Threads because this functionality is built into Node.js.
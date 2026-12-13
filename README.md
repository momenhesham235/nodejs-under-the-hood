# Node.js Under the Hood

Understand how Node.js works internally through practical experiments, measurable results, and progressively improved implementations.

This repository is a hands-on learning project focused on Node.js internals, backend performance, and production-oriented engineering practices.

## Goals

- Understand Node.js runtime behavior beyond the API surface.
- Investigate performance bottlenecks through experiments.
- Compare problematic implementations with improved alternatives.
- Practice clean backend architecture using TypeScript and Express.
- Build practical knowledge that connects backend engineering with DevOps.

## Technology Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Backend framework:** Express
- **Package manager:** pnpm
- **Development workflow:** Nodemon
- **Runtime capabilities:** Built-in Node.js APIs, including Worker Threads

## Project Structure

```text
nodejs-under-the-hood/
├── docs/
│   └── dependencies.md
├── src/
│   ├── app.ts
│   ├── server.ts
│   └── lessons/
│       └── 01-event-loop-blocking/
│           ├── routes/
│           ├── controllers/
│           ├── services/
│           ├── workers/
│           └── README.md
├── README.md
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

Each lesson lives in its own directory and contains the implementation and documentation relevant to that topic.

The shared application entry points remain in `src/app.ts` and `src/server.ts`; individual lessons should not replace the shared server.

## Lessons

### 01 — Event Loop Blocking

Explore how synchronous CPU-intensive JavaScript blocks the main thread, delays unrelated HTTP requests, and affects API responsiveness.

Compare a blocking implementation with a Worker Thread implementation.

See [`01-event-loop-blocking`](src/lessons/01-event-loop-blocking/README.md).

More lessons will be added as the project progresses.

## Getting Started

### Prerequisites

- Node.js
- pnpm

### Install Dependencies

```bash
pnpm install
```

### Start Development Server

```bash
pnpm dev
```

### Build the Project

```bash
pnpm build
```

### Run the Built Application

```bash
pnpm start
```

The application uses port `3000` by default unless configured otherwise.

## Learning Method

Every lesson aims to follow this workflow:

1. Define the problem.
2. Explain the underlying Node.js behavior.
3. Implement and observe the problematic approach.
4. Measure the impact.
5. Implement an improved approach.
6. Compare the evidence and document the trade-offs.

Measurements are local observations, not universal performance guarantees.

## Documentation

- [Dependency Guide](docs/dependencies.md)
- [Event Loop Blocking](src/lessons/01-event-loop-blocking/README.md)

## License

See [LICENSE](LICENSE).
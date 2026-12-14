# Request Lifecycle

This document describes how an HTTP request moves through the shared Express application, from the server entry point through middleware, routes, controllers, and services, and back to the client.

## The Request Path

```text
Client
  -> server.ts starts the HTTP server
  -> app.ts applies middleware
  -> mounted router and route match the request
  -> controller handles the request
  -> service performs application work
  -> controller sends the response
  -> Client
```

In this project:

1. [`server.ts`](../src/server.ts) starts listening on the configured port and uses the Express app exported from `app.ts`.
2. [`app.ts`](../src/app.ts) registers middleware and mounts the routers.
3. Express runs the middleware in registration order, then finds a matching route.
4. The route calls its controller. The controller reads request data, calls the required service, and builds the HTTP response.
5. The service performs the operation and returns data to the controller. Services should not send HTTP responses.
6. The controller sends the response with `res`, ending the request.

## Middleware

Middleware runs between receiving a request and reaching the final route handler. It can parse request data, add shared information to the request, reject a request, or pass control onward with `next()`.

The shared app currently registers `express.json()` before the routes. It parses JSON request bodies. For example, it is useful for a `POST` request with a JSON body; the existing lesson endpoints use `GET` and do not send JSON bodies.

Middleware order matters: a middleware must be registered before the route if it needs to run for that route. There is currently no lesson-specific authentication, logging, or custom error-handling middleware.

## Route, Controller, and Service

These layers have separate responsibilities:

| Layer | Responsibility |
|---|---|
| Route | Defines the HTTP method and path, then selects the controller |
| Controller | Handles the Express request and response, calls services, and forwards errors |
| Service | Performs application or business logic and returns data without depending on Express |

For example, the thread-pool lesson's async request follows this path:

```text
GET /api/debug/thread-pool/async
  -> app mounts threadPoolRouter under /api
  -> thread-pool.routes.ts matches /debug/thread-pool/async
  -> testAsyncHash controller runs
  -> runAsyncHash service runs PBKDF2
  -> controller sends the JSON response
```

The route is registered in [`thread-pool.routes.ts`](../src/lessons/02-event-loop-vs-thread-pool/routes/thread-pool.routes.ts), the controller is in [`thread-pool.controller.ts`](../src/lessons/02-event-loop-vs-thread-pool/controllers/thread-pool.controller.ts), and the service is in [`thread-pool.service.ts`](../src/lessons/02-event-loop-vs-thread-pool/services/thread-pool.service.ts). The full URL combines the `/api` mount prefix in `app.ts` with the route path.

The health endpoint is a simpler example: it is registered directly in `app.ts`, so it does not use a separate route module, controller, or service.

## Errors

Controllers can catch a service error and pass it to `next(error)`. Express then continues through error handling rather than treating the request as successful. This application does not define a custom error middleware, so Express's default error handler handles forwarded errors.

Keep error handling explicit: do not send a success response when the service failed. A request should receive one response, either from the successful controller path or from error handling.

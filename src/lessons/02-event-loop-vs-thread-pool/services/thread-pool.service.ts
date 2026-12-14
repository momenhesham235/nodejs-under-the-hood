import { pbkdf2, pbkdf2Sync, randomBytes } from "node:crypto";
import { performance } from "node:perf_hooks";

const ITERATIONS = 800_000;
const KEY_LENGTH = 32;
const DIGEST = "sha256";

const createSalt = (): Buffer => randomBytes(16);

export const runSyncHash = () => {
  const salt = createSalt();
  const start = performance.now();

  pbkdf2Sync("nodejs-learning", salt, ITERATIONS, KEY_LENGTH, DIGEST);

  return {
    mode: "sync",
    iterations: ITERATIONS,
    durationMs: Number((performance.now() - start).toFixed(2)),
  };
};

export const runAsyncHash = () => {
  const salt = createSalt();
  const start = performance.now();

  return new Promise<{
    mode: string;
    iterations: number;
    durationMs: number;
  }>((resolve, reject) => {
    pbkdf2("nodejs-learning", salt, ITERATIONS, KEY_LENGTH, DIGEST, (error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve({
        mode: "async",
        iterations: ITERATIONS,
        durationMs: Number((performance.now() - start).toFixed(2)),
      });
    });
  });
};

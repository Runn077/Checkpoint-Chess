import { withTimeLimit } from "@checkpoint-chess/shared";
import { createClient } from "redis";
import { z } from "zod";

/** Redis answers in a few milliseconds. After this, asking Lichess is better. */
const ANSWER_LIMIT_MS = 500;

const RECONNECT_MS = 10_000;

/** Hosts close a quiet connection. Heroku does so after 5 minutes. */
const PING_MS = 60_000;

const redisUrlSchema = z.url({ protocol: /^rediss?$/ });

/** The time limit is the only thing that stops a request to Redis. */
const NEVER_STOPPED = new AbortController().signal;

type Connection = {
  client: ReturnType<typeof createRedisClient>;
  isDown: boolean;
};

/** Null without Redis. Undefined until it is first needed. */
let connection: Connection | null | undefined;

/**
 * Reads a text from Redis. Without Redis, or when it has a problem, there is
 * simply nothing saved, because the app must work without it.
 */
export async function readFromRedis(key: string): Promise<string | null> {
  return askRedis((client) => client.get(key));
}

/** Saves a text in Redis, if there is one and it has room. */
export async function saveInRedis(
  key: string,
  text: string,
  lifetimeSeconds: number,
): Promise<void> {
  await askRedis((client) =>
    client.set(key, text, {
      expiration: { type: "EX", value: lifetimeSeconds },
    }),
  );
}

async function askRedis<T>(
  request: (client: Connection["client"]) => Promise<T>,
): Promise<T | null> {
  // Not ??=, which would check a missing setting again each time.
  if (connection === undefined) connection = connect();
  if (!connection || connection.isDown) return null;
  const { client } = connection;
  try {
    // While it connects for the first time, the client holds requests back.
    return await withTimeLimit(
      () => request(client),
      ANSWER_LIMIT_MS,
      NEVER_STOPPED,
    );
  } catch (error) {
    console.error("Redis request failed:", error);
    return null;
  }
}

function connect(): Connection | null {
  const setting = process.env.REDIS_URL;
  if (!setting) return null;
  const url = redisUrlSchema.safeParse(setting);
  if (!url.success) {
    // Doesn't show the address, because it contains the password.
    console.error("REDIS_URL is not a Redis address, so Redis isn't used.");
    return null;
  }

  const client = createRedisClient(url.data);
  const created: Connection = { client, isDown: false };
  // The client keeps trying to connect. Until it can, nobody waits for it.
  client.on("error", (error) => {
    created.isDown = true;
    console.error("Redis connection failed:", error);
  });
  client.on("ready", () => {
    created.isDown = false;
  });
  client.connect().catch((error) => {
    created.isDown = true;
    console.error("Connecting to Redis failed:", error);
  });
  return created;
}

function createRedisClient(url: string) {
  return createClient({
    url,
    pingInterval: PING_MS,
    socket: {
      reconnectStrategy: RECONNECT_MS,
      // Heroku signs its own certificates, so they can't be checked. The
      // connection is still encrypted.
      ...(url.startsWith("rediss:") && {
        tls: true,
        rejectUnauthorized: false,
      }),
    },
  });
}

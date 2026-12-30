import { neon } from '@neondatabase/serverless';

let client;

// Created on first use so that a missing DATABASE_URL ends in a clean 500 response.
export function getSql() {
  client ??= neon(process.env.DATABASE_URL);
  return client;
}

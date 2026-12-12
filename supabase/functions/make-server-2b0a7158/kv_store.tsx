/* Key-value store on one Supabase table, used for the daily usage counters. */

/* Table schema:
CREATE TABLE kv_store_2b0a7158 (
  key TEXT NOT NULL PRIMARY KEY,
  value JSONB NOT NULL
);
*/

// View at https://supabase.com/dashboard/project/mrtymqdzaonsafeoisqi/database/tables

// This file provides a simple key-value interface for storing Figma Make data. It should be adequate for most small-scale use cases.
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";

const client = () => createClient(
  Deno.env.get("SUPABASE_URL"),
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
);

// Set stores a key-value pair in the database.
export const set = async (key: string, value: any): Promise<void> => {
  const supabase = client()
  const { error } = await supabase.from("kv_store_2b0a7158").upsert({
    key,
    value
  });
  if (error) {
    throw new Error(error.message);
  }
};

// Get retrieves a key-value pair from the database.
export const get = async (key: string): Promise<any> => {
  const supabase = client()
  const { data, error } = await supabase.from("kv_store_2b0a7158").select("value").eq("key", key).maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data?.value;
};

// Delete deletes a key-value pair from the database.
export const del = async (key: string): Promise<void> => {
  const supabase = client()
  const { error } = await supabase.from("kv_store_2b0a7158").delete().eq("key", key);
  if (error) {
    throw new Error(error.message);
  }
};

// Sets multiple key-value pairs in the database.
export const mset = async (keys: string[], values: any[]): Promise<void> => {
  const supabase = client()
  const { error } = await supabase.from("kv_store_2b0a7158").upsert(keys.map((k, i) => ({ key: k, value: values[i] })));
  if (error) {
    throw new Error(error.message);
  }
};

// Gets multiple key-value pairs from the database.
export const mget = async (keys: string[]): Promise<any[]> => {
  const supabase = client()
  const { data, error } = await supabase.from("kv_store_2b0a7158").select("value").in("key", keys);
  if (error) {
    throw new Error(error.message);
  }
  return data?.map((d) => d.value) ?? [];
};

// Deletes multiple key-value pairs from the database.
export const mdel = async (keys: string[]): Promise<void> => {
  const supabase = client()
  const { error } = await supabase.from("kv_store_2b0a7158").delete().in("key", keys);
  if (error) {
    throw new Error(error.message);
  }
};

// Counts one use of a limit in a single database step and says whether it's
// within the limit. Uses kv_increment_2b0a7158 from supabase/migrations/; if
// that function isn't installed yet it falls back to a read and a write,
// which works but lets simultaneous requests slip past the limit.
let incrementFallbackWarned = false;
export const increment = async (key: string, limit: number): Promise<boolean> => {
  const supabase = client()
  const { data, error } = await supabase.rpc("kv_increment_2b0a7158", { counter_key: key, max_count: limit });
  if (!error) return data === true;
  if (!incrementFallbackWarned) {
    console.warn("kv_increment_2b0a7158 not available, falling back to read and write:", error.message);
    incrementFallbackWarned = true;
  }
  const count = (await get(key)) || 0;
  if (count >= limit) return false;
  await set(key, count + 1);
  return true;
};

// Search for key-value pairs by prefix.
export const getByPrefix = async (prefix: string): Promise<any[]> => {
  const supabase = client()
  const { data, error } = await supabase.from("kv_store_2b0a7158").select("key, value").like("key", prefix + "%");
  if (error) {
    throw new Error(error.message);
  }
  return data?.map((d) => d.value) ?? [];
};
-- Counts one use of a daily limit in a single step. Reading the count and
-- writing it back in two steps lets requests that arrive at the same time all
-- read the same count and slip past the limit; this can't.
-- Returns true when this use is within the limit.
create or replace function public.kv_increment_2b0a7158(counter_key text, max_count integer)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  new_count integer;
begin
  insert into kv_store_2b0a7158 as kv (key, value)
  values (counter_key, to_jsonb(1))
  on conflict (key) do update
    set value = to_jsonb((kv.value #>> '{}')::integer + 1)
    where (kv.value #>> '{}')::integer < max_count
  returning (value #>> '{}')::integer into new_count;
  return new_count is not null and new_count <= max_count;
end;
$$;

-- Only the Edge Function (service role) may call it. Without this anyone with
-- the public anon key could call it and use up the limits for everyone.
revoke execute on function public.kv_increment_2b0a7158(text, integer) from public, anon, authenticated;
grant execute on function public.kv_increment_2b0a7158(text, integer) to service_role;

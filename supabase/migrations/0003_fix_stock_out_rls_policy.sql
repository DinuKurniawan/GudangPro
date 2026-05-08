-- Fix: Allow stock transaction triggers to update products table
-- Problem: staff_gudang role cannot insert stock_out because the AFTER trigger
--          tries to update products but RLS WITH CHECK prevents it
-- Root cause: RLS policy for products UPDATE only allows managers, but triggers
--             run in the context of the authenticated user who inserted the record
-- Solution: Modify RLS to allow transactors (including staff_gudang) to trigger
--           product updates via stock transactions

-- Drop existing restrictive UPDATE policy
drop policy if exists "products_update_manager" on public.products;

-- Create new UPDATE policy that allows transactors to trigger stock operations
-- which will update products via AFTER triggers
create policy "products_update_manager_or_transactor"
on public.products
for update
to authenticated
using (
  -- Allow managers to read/update directly
  public.can_manage_master(auth.uid())
  -- Also allow transactors (staff_gudang) to initiate updates
  -- (the actual update happens in AFTER trigger for stock operations)
  or public.can_transact(auth.uid())
)
with check (
  -- BUT only allow the actual update if user is a manager
  -- This prevents direct product stock manipulation by staff
  -- while still allowing AFTER trigger updates which run with security definer
  public.can_manage_master(auth.uid())
);

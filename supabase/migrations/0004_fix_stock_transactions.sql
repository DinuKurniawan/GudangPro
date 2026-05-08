-- Fix stock transaction save errors for barang masuk and keluar
-- Stock in needs the trigger to run with elevated privileges so it can update products.
-- Stock out keeps the transactor-aware product update policy in place for transaction flow.

create or replace function public.after_stock_in_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set stok = stok + new.jumlah,
      harga_beli = case when new.harga_beli > 0 then new.harga_beli else harga_beli end,
      updated_at = now()
  where id = new.barang_id;

  insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
  values (new.user_id, 'Menambahkan barang masuk ' || new.nomor_transaksi, 'stock_in', new.id);

  return new;
end;
$$;

drop policy if exists "products_update_manager_or_transactor" on public.products;
drop policy if exists "products_update_manager" on public.products;

create policy "products_update_manager_or_transactor"
on public.products
for update
to authenticated
using (
  public.can_manage_master(auth.uid())
  or public.can_transact(auth.uid())
)
with check (
  public.can_manage_master(auth.uid())
);

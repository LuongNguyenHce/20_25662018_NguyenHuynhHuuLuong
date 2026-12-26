-- Trà Mây V3. Áp dụng sau khi đã tạo 5 bảng V2. Có thể chạy lại.
begin;
create schema if not exists tramay_private;
revoke all on schema tramay_private from public,anon;
grant usage on schema tramay_private to authenticated;
create table if not exists tramay_private.staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);
revoke all on tramay_private.staff from public,anon,authenticated;
alter table tramay_private.staff enable row level security;

alter table public.orders add column if not exists owner_uid uuid references auth.users(id) on delete set null;
create index if not exists tm_owner_date on public.orders(owner_uid,created_at desc);
create index if not exists tm_date on public.orders(created_at desc);
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from public,anon,authenticated;

-- RPC chỉ nhận thao tác đã định nghĩa, không nhận SQL từ trình duyệt.
create or replace function tramay_private.run_tm(op text, payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $fn$
declare
  uid_now uuid := auth.uid();
  staff_ok boolean;
  oid uuid;
  rid uuid;
  item jsonb;
  prod public.products%rowtype;
  cost integer;
  number_of_cups integer;
  sum_vnd integer := 0;
  saving integer := 0;
  new_state text;
  old_state text;
  result jsonb;
begin
  if uid_now is null then raise exception 'LOGIN_REQUIRED'; end if;
  select exists(select 1 from tramay_private.staff where user_id=uid_now) into staff_ok;

  if op='place' then
    rid := (payload->>'request')::uuid;
    if rid is null or jsonb_typeof(payload->'lines') is distinct from 'array'
       or jsonb_array_length(payload->'lines') not between 1 and 50 then
      raise exception 'INVALID_CART';
    end if;
    -- Một request_id chỉ tạo một đơn, kể cả khi mất phản hồi mạng.
    insert into public.orders(owner_uid,request_id,customer_name,phone_tail,note,subtotal)
    values(uid_now,rid,btrim(payload->>'name'),payload->>'tail',coalesce(payload->>'note',''),1)
    on conflict(request_id) do nothing returning id into oid;
    if oid is null then
      select id into oid from public.orders where request_id=rid and owner_uid=uid_now;
      if oid is null then raise exception 'REQUEST_CONFLICT'; end if;
      return jsonb_build_object('id',oid);
    end if;
    for item in select value from jsonb_array_elements(payload->'lines') loop
      select * into prod from public.products where id=item->>'product' and active;
      if not found then raise exception 'OUT_OF_STOCK'; end if;
      cost := prod.price_m + case when item->>'size'='L' then 5000 else 0 end;
      if (item->>'pearl')::boolean then
        cost := cost + (select price from public.toppings where id='TC' and active);
      end if;
      if (item->>'jelly')::boolean then
        cost := cost + (select price from public.toppings where id='TH' and active);
      end if;
      if cost is null then raise exception 'OUT_OF_STOCK'; end if;
      number_of_cups := (item->>'n')::integer;
      insert into public.order_items(order_id,product_id,size,sugar,ice,pearl,jelly,qty,unit_price)
      values(oid,prod.id,item->>'size',(item->>'sugar')::smallint,(item->>'ice')::smallint,
        (item->>'pearl')::boolean,(item->>'jelly')::boolean,number_of_cups,cost);
      sum_vnd := sum_vnd + number_of_cups*cost;
    end loop;
    if payload->>'promo'='MAY10' and sum_vnd>=99000 then saving:=10000; end if;
    if (payload->>'expected')::integer is distinct from (sum_vnd-saving) then
      raise exception 'PRICE_CHANGED';
    end if;
    update public.orders set subtotal=sum_vnd,discount=saving,
      promo_code=case when saving>0 then 'MAY10' end where id=oid;
    return jsonb_build_object('id',oid);

  elsif op in ('mine','queue') then
    if op='queue' and not staff_ok then raise exception 'STAFF_ONLY'; end if;
    select coalesce(jsonb_agg(jsonb_build_object(
      'uid',o.id,'name',o.customer_name,'tail',o.phone_tail,'note',o.note,
      'status',o.status,'sum',o.subtotal,'discount',o.discount,'due',o.total,
      'time',o.created_at,'lines',(
        select jsonb_agg(jsonb_build_object(
          'id',p.image_index,'size',i.size,'sugar',i.sugar,'ice',i.ice,
          'pearl',i.pearl,'jelly',i.jelly,'n',i.qty,'unit',i.unit_price
        ) order by p.image_index,i.id) from public.order_items i
        join public.products p on p.id=i.product_id where i.order_id=o.id
      )) order by o.created_at desc),'[]'::jsonb) into result
    from (select * from public.orders where owner_uid=uid_now or (op='queue' and staff_ok)
          order by created_at desc limit 100) o;
    return result;

  elsif op in ('cancel','next') then
    oid := (payload->>'uid')::uuid;
    old_state := payload->>'status';
    if op='cancel' and old_state='new' then new_state:='cancelled';
    elsif op='next' and staff_ok then
      new_state:=case old_state when 'new' then 'making' when 'making' then 'ready'
                    when 'ready' then 'done' end;
    end if;
    if new_state is null then raise exception 'NOT_ALLOWED'; end if;
    update public.orders set status=new_state where id=oid and status=old_state
      and (staff_ok or (op='cancel' and owner_uid=uid_now));
    if not found then raise exception 'REFRESH_ORDER'; end if;
    return jsonb_build_object('status',new_state);
  end if;
  raise exception 'NOT_ALLOWED';
end;
$fn$;

create or replace function public.tramay_v3(op text,payload jsonb)
returns jsonb language sql security invoker set search_path = ''
as $$ select tramay_private.run_tm($1,$2); $$;
revoke execute on function tramay_private.run_tm(text,jsonb) from public,anon;
revoke execute on function public.tramay_v3(text,jsonb) from public,anon;
grant execute on function tramay_private.run_tm(text,jsonb) to authenticated;
grant execute on function public.tramay_v3(text,jsonb) to authenticated;
notify pgrst, 'reload schema';
commit;
select 'V3 OK' as ket_qua, count(*) as so_mon from public.products where active;

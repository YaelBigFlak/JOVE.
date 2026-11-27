create type public.app_role as enum ('admin', 'user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, role public.app_role not null, unique(user_id,role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy own_roles on public.user_roles for select to authenticated using(user_id=(select auth.uid()));
create function public.has_role(_user_id uuid,_role public.app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
revoke execute on function public.has_role(uuid,public.app_role) from public,anon; grant execute on function public.has_role(uuid,public.app_role) to authenticated,service_role;
create table public.products(id uuid primary key default gen_random_uuid(), name text not null, category text not null, price numeric(10,2) not null check(price>=0), old_price numeric(10,2), stock integer not null default 24 check(stock>=0), presentation text not null default '30 ml', description text not null default 'Un esencial para complementar tu rutina de cuidado facial.', ingredients text not null default 'Consultar la etiqueta del producto antes de usar.', benefits text not null default 'Complementa tu rutina de cuidado facial.', usage text not null default 'Aplicar sobre la piel limpia. Realizar una prueba de sensibilidad antes del primer uso.', images text[] not null default '{}', featured boolean not null default false, popularity integer not null default 0, created_at timestamptz not null default now());
grant select on public.products to anon,authenticated; grant insert,update,delete on public.products to authenticated; grant all on public.products to service_role;
alter table public.products enable row level security;
create policy product_read on public.products for select to anon,authenticated using(true);
create policy product_insert on public.products for insert to authenticated with check((select public.has_role((select auth.uid()),'admin')));
create policy product_update on public.products for update to authenticated using((select public.has_role((select auth.uid()),'admin'))) with check((select public.has_role((select auth.uid()),'admin')));
create policy product_delete on public.products for delete to authenticated using((select public.has_role((select auth.uid()),'admin')));
create table public.store_settings(id integer primary key default 1 check(id=1), shipping_fee numeric not null default 99 check(shipping_fee>=0), free_shipping numeric not null default 500 check(free_shipping>=0), bank_details text not null default '', transfer_enabled boolean not null default false, whatsapp text not null default '525618472027');
grant select on public.store_settings to anon,authenticated; grant update on public.store_settings to authenticated; grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy settings_read on public.store_settings for select to anon,authenticated using(true);
create policy settings_update on public.store_settings for update to authenticated using((select public.has_role((select auth.uid()),'admin'))) with check((select public.has_role((select auth.uid()),'admin')));
create table public.coupons(id uuid primary key default gen_random_uuid(), code text not null unique, percent integer not null check(percent between 1 and 100), active boolean not null default true);
grant select,insert,update,delete on public.coupons to authenticated; grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create policy coupon_admin on public.coupons for all to authenticated using((select public.has_role((select auth.uid()),'admin'))) with check((select public.has_role((select auth.uid()),'admin')));
create table public.orders(id uuid primary key default gen_random_uuid(), folio text not null unique default ('JV-'||upper(encode(gen_random_bytes(12),'hex'))), customer jsonb not null, items jsonb not null, subtotal numeric not null, discount numeric not null default 0, shipping numeric not null, total numeric not null, status text not null default 'pendiente' check(status in ('pendiente','pagado','preparando','enviado','entregado','cancelado')), tracking text not null default '', reference text not null default '', created_at timestamptz not null default now());
grant select,update on public.orders to authenticated; grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy order_admin_select on public.orders for select to authenticated using((select public.has_role((select auth.uid()),'admin')));
create policy order_admin_update on public.orders for update to authenticated using((select public.has_role((select auth.uid()),'admin'))) with check((select public.has_role((select auth.uid()),'admin')));
create table public.reviews(id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, order_id uuid not null references public.orders(id), author text not null, rating integer not null check(rating between 1 and 5), body text not null, verified boolean not null default false);
create index reviews_product_idx on public.reviews(product_id); create index reviews_order_idx on public.reviews(order_id);
grant select on public.reviews to anon,authenticated; grant insert,update,delete on public.reviews to authenticated; grant all on public.reviews to service_role;
alter table public.reviews enable row level security;
create policy review_anon on public.reviews for select to anon using(verified);
create policy review_read on public.reviews for select to authenticated using(verified or (select public.has_role((select auth.uid()),'admin')));
create policy review_insert on public.reviews for insert to authenticated with check((select public.has_role((select auth.uid()),'admin')));
create policy review_update on public.reviews for update to authenticated using((select public.has_role((select auth.uid()),'admin'))) with check((select public.has_role((select auth.uid()),'admin')));
create policy review_delete on public.reviews for delete to authenticated using((select public.has_role((select auth.uid()),'admin')));
create function public.check_coupon(_code text) returns integer language sql stable security definer set search_path=public as $$ select percent from public.coupons where active and code=upper(trim(_code)) $$;
revoke execute on function public.check_coupon(text) from public; grant execute on function public.check_coupon(text) to anon,authenticated;
create function public.track_order(_folio text,_email text) returns table(folio text,status text,tracking text,created_at timestamptz) language sql stable security definer set search_path=public as $$ select o.folio,o.status,o.tracking,o.created_at from public.orders o where o.folio=_folio and lower(o.customer->>'email')=lower(_email) limit 1 $$;
revoke execute on function public.track_order(text,text) from public; grant execute on function public.track_order(text,text) to anon,authenticated;
create function public.place_order(_customer jsonb,_items jsonb,_coupon text default '',_reference text default '') returns jsonb language plpgsql security definer set search_path=public as $$ declare s public.store_settings; p public.products; line jsonb; lines jsonb:='[]'; sub numeric:=0; disc numeric:=0; ship numeric; pct integer:=0; n integer; result public.orders; begin select * into s from public.store_settings where id=1; if not s.transfer_enabled or s.bank_details='' then raise exception 'Los pagos aún no están habilitados.'; end if; if jsonb_typeof(_items)<>'array' or jsonb_array_length(_items)=0 or jsonb_array_length(_items)>100 then raise exception 'Bolsa no válida'; end if; if length(coalesce(_customer->>'name',''))<2 or coalesce(_customer->>'email','') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or length(coalesce(_customer->>'address',''))<5 or length(coalesce(_customer->>'phone',''))<10 or length(coalesce(_customer->>'city',''))<2 or coalesce(_customer->>'postal','') !~ '^[0-9]{5}$' then raise exception 'Completa tus datos de entrega.'; end if; for line in select value from jsonb_array_elements(_items) order by value->>'id' loop n:=(line->>'quantity')::integer; if n<1 or n>1000 then raise exception 'Cantidad no válida'; end if; select * into p from public.products where id=(line->>'id')::uuid for update; if not found or p.stock<n then raise exception 'Existencias insuficientes'; end if; update public.products set stock=stock-n where id=p.id; sub:=sub+p.price*n; lines:=lines||jsonb_build_array(jsonb_build_object('id',p.id,'name',p.name,'price',p.price,'quantity',n)); end loop; if _coupon<>'' then select public.check_coupon(_coupon) into pct; if pct is null then raise exception 'Cupón no válido'; end if; end if; disc:=round(sub*pct/100,2); ship:=case when sub-disc>=s.free_shipping then 0 else s.shipping_fee end; insert into public.orders(customer,items,subtotal,discount,shipping,total,reference) values(_customer,lines,sub,disc,ship,sub-disc+ship,left(_reference,300)) returning * into result; return jsonb_build_object('folio',result.folio,'total',result.total,'status',result.status); end $$;
revoke execute on function public.place_order(jsonb,jsonb,text,text) from public; grant execute on function public.place_order(jsonb,jsonb,text,text) to anon,authenticated;
create policy product_image_read on storage.objects for select to anon,authenticated using(bucket_id='product-images');
create policy product_image_insert on storage.objects for insert to authenticated with check(bucket_id='product-images' and (select public.has_role((select auth.uid()),'admin')));
create policy product_image_delete on storage.objects for delete to authenticated using(bucket_id='product-images' and (select public.has_role((select auth.uid()),'admin')));
insert into public.store_settings(id) values(1);
insert into public.products(name,category,price,old_price,presentation,featured,popularity,images) values
('Sérum Ácido Hialurónico','Sérums',349,429,'30 ml',true,100,array['/__l5e/assets-v1/cbca0493-2389-4f1f-85f1-78140f83fc7c/jove-serum.png']),
('Crema Hidratante de Ceramidas','Cremas hidratantes',389,null,'50 g',true,95,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Gel Limpiador Suave','Limpiadores faciales',249,null,'150 ml',true,90,array['/__l5e/assets-v1/43863217-6a1a-4bda-8cb3-bafe84eab80e/jove-cleanser.png']),
('Protector Solar Diario SPF 50','Protectores solares',399,469,'50 ml',true,85,array['/__l5e/assets-v1/e2d791cc-7463-4c58-9d0c-15a01664703c/jove-sunscreen.png']),
('Espuma Limpiadora de Avena','Limpiadores faciales',279,null,'150 ml',false,50,array['/__l5e/assets-v1/43863217-6a1a-4bda-8cb3-bafe84eab80e/jove-cleanser.png']),
('Bálsamo Desmaquillante','Limpiadores faciales',329,null,'80 g',false,45,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Sérum Niacinamida','Sérums',369,null,'30 ml',false,70,array['/__l5e/assets-v1/cbca0493-2389-4f1f-85f1-78140f83fc7c/jove-serum.png']),
('Sérum Vitamina C','Sérums',429,null,'30 ml',false,75,array['/__l5e/assets-v1/cbca0493-2389-4f1f-85f1-78140f83fc7c/jove-serum.png']),
('Crema Nutritiva Nocturna','Cremas hidratantes',449,null,'50 g',false,60,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Gel Hidratante Aloe','Cremas hidratantes',299,null,'50 g',false,55,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Protector Solar Mineral SPF 50','Protectores solares',449,null,'50 ml',false,60,array['/__l5e/assets-v1/e2d791cc-7463-4c58-9d0c-15a01664703c/jove-sunscreen.png']),
('Protector Solar con Color SPF 50','Protectores solares',469,null,'50 ml',false,65,array['/__l5e/assets-v1/e2d791cc-7463-4c58-9d0c-15a01664703c/jove-sunscreen.png']),
('Mascarilla de Arcilla Rosa','Mascarillas faciales',259,null,'60 g',false,50,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Mascarilla Hidratante Nocturna','Mascarillas faciales',319,null,'60 g',false,55,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Mascarilla Calmante de Avena','Mascarillas faciales',279,null,'60 g',false,45,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Tónico Hidratante de Rosas','Tónicos',229,null,'120 ml',false,50,array['/__l5e/assets-v1/43863217-6a1a-4bda-8cb3-bafe84eab80e/jove-cleanser.png']),
('Tónico Equilibrante','Tónicos',249,null,'120 ml',false,45,array['/__l5e/assets-v1/43863217-6a1a-4bda-8cb3-bafe84eab80e/jove-cleanser.png']),
('Esencia Calmante','Tónicos',289,null,'120 ml',false,40,array['/__l5e/assets-v1/43863217-6a1a-4bda-8cb3-bafe84eab80e/jove-cleanser.png']),
('Exfoliante Suave PHA','Exfoliantes',329,null,'30 ml',false,50,array['/__l5e/assets-v1/cbca0493-2389-4f1f-85f1-78140f83fc7c/jove-serum.png']),
('Exfoliante Enzimático','Exfoliantes',299,null,'50 g',false,45,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Loción Exfoliante BHA','Exfoliantes',349,null,'100 ml',false,40,array['/__l5e/assets-v1/43863217-6a1a-4bda-8cb3-bafe84eab80e/jove-cleanser.png']),
('Contorno de Ojos con Cafeína','Contorno de ojos',299,null,'15 ml',false,50,array['/__l5e/assets-v1/cbca0493-2389-4f1f-85f1-78140f83fc7c/jove-serum.png']),
('Crema de Ojos Hidratante','Contorno de ojos',329,null,'15 g',false,45,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Contorno de Ojos Nutritivo','Contorno de ojos',359,null,'15 g',false,40,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Bálsamo Labial Karité','Productos para labios',129,null,'10 g',false,50,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Mascarilla Labial Nocturna','Productos para labios',179,null,'15 g',false,45,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Bálsamo Labial Rosa','Productos para labios',149,null,'10 g',false,40,array['/__l5e/assets-v1/fb86220e-2b4e-44a9-975e-d32bea3b4d31/jove-cream.png']),
('Kit Rutina Esencial','Kits de cuidado facial',799,967,'3 productos',false,75,array['/__l5e/assets-v1/2436ab61-7114-493d-9c32-c1b2c54f2c7f/jove-hero.png']),
('Kit Hidratación Intensa','Kits de cuidado facial',899,1067,'3 productos',false,65,array['/__l5e/assets-v1/2436ab61-7114-493d-9c32-c1b2c54f2c7f/jove-hero.png']),
('Kit Ritual de Noche','Kits de cuidado facial',999,1197,'3 productos',false,55,array['/__l5e/assets-v1/2436ab61-7114-493d-9c32-c1b2c54f2c7f/jove-hero.png']);
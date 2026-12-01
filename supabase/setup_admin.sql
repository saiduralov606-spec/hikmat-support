-- «Ҳамроҳ»: birinchi kompaniya va admin. SQL Editor'da migratsiyadan (0001_hamroh.sql) KEYIN bir marta ishga tushiring.
-- <USER_UID> o'rniga: Authentication → Users → yaratgan foydalanuvchingizning «UID» qiymati.
-- Kompaniya nomini va admin ismini o'zgartiring. Ishonch raqamini keyin admin panelda kiritasiz.

with c as (
  insert into public.companies (name) values ('HIKMAT TRAVEL') returning id
)
insert into public.admins (user_id, company_id, name)
select '<USER_UID>'::uuid, c.id, 'Admin' from c;

-- Ikkinchi admin qo'shish (o'sha kompaniyaga):
-- insert into public.admins (user_id, company_id, name)
-- select '<BOSHQA_USER_UID>'::uuid, company_id, 'Ism' from public.admins where user_id = '<USER_UID>'::uuid;

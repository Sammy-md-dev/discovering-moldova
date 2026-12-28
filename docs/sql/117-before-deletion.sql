-- Read only. Set the exact account email below in the private SQL editor, never commit it.
-- Resolve and review any linked files before attempting account deletion.
with target as (
 select id from auth.users where lower(email)=lower('REPLACE_WITH_ACCOUNT_EMAIL') and deleted_at is null
)
select case when t.id is null then 'ACCOUNT NOT FOUND'
 when o.id is null then 'NO STORAGE OBJECTS'
 when i.object_id is not null then 'CHECK LICENCE AND TRANSFER'
 else 'MANUAL RIGHTS REVIEW' end as status,
 o.bucket_id,o.name,i.version,i.accepted,i.digest
from (values(1)) dummy(n) left join target t on true
left join storage.objects o on o.owner_id=t.id::text
left join hlm117.images i on i.object_id=o.id and i.path=o.name and o.bucket_id='hlm-photos'
order by o.bucket_id,o.name;

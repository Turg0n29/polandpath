-- Removes everything demo_data.sql added. Deleting the accounts also deletes
-- their profiles, checklist marks, coordinator links and notifications.
delete from auth.users
where email like 'demo.%@polandpath.test'
  and raw_user_meta_data ->> 'demo' = 'true';

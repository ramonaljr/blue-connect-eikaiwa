-- ============================================================================
-- 1. Email lookup: signed-out visitors could call find_user_id_by_email and
--    learn whether an email has an account. Signed-in users keep it, because
--    adding a friend by email needs it.
-- ============================================================================
revoke execute on function public.find_user_id_by_email(text) from public, anon;
grant execute on function public.find_user_id_by_email(text) to authenticated, service_role;

-- ============================================================================
-- 2. Account deletion requests, carried out by the daily delete-accounts job.
--    Users can read their own request. Only the service role can write.
-- ============================================================================
create table public.account_deletion_requests (
  user_id uuid primary key references public.users(id) on delete cascade,
  requested_at timestamptz not null default now(),
  scheduled_for timestamptz not null
);

create index account_deletion_requests_scheduled_for_idx
  on public.account_deletion_requests (scheduled_for);

alter table public.account_deletion_requests enable row level security;

revoke all on public.account_deletion_requests from public, anon, authenticated;
grant select on public.account_deletion_requests to authenticated;
grant select, insert, update, delete on public.account_deletion_requests to service_role;

create policy "Users can view own deletion request"
  on public.account_deletion_requests for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================================
-- 3. Payout records are financial history. Deleting a learner used to delete
--    their lessons and, with them, the tutor's payout rows, including money
--    still owed. Keep the rows and drop only the link to the deleted person.
-- ============================================================================
alter table public.tutor_payouts alter column tutor_id drop not null;
alter table public.tutor_payouts alter column lesson_id drop not null;

alter table public.tutor_payouts
  drop constraint tutor_payouts_tutor_id_fkey,
  add constraint tutor_payouts_tutor_id_fkey
    foreign key (tutor_id) references public.users(id) on delete set null,
  drop constraint tutor_payouts_lesson_id_fkey,
  add constraint tutor_payouts_lesson_id_fkey
    foreign key (lesson_id) references public.lessons(id) on delete set null;

-- ============================================================================
-- 4. These two references had no delete rule, so they blocked deleting anyone
--    who runs an organization or canceled someone else's lesson.
-- ============================================================================
alter table public.lessons
  drop constraint lessons_canceled_by_fkey,
  add constraint lessons_canceled_by_fkey
    foreign key (canceled_by) references public.users(id) on delete set null;

alter table public.organizations
  drop constraint organizations_admin_user_id_fkey,
  add constraint organizations_admin_user_id_fkey
    foreign key (admin_user_id) references public.users(id) on delete set null;

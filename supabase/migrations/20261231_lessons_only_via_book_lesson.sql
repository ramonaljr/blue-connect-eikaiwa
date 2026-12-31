-- Lessons may only be created by the book_lesson RPC, which spends a credit and
-- checks the slot. This policy also let a learner insert a lesson directly for
-- free and then cancel it for a lesson credit. book_lesson is SECURITY DEFINER,
-- so it does not need the policy.
drop policy if exists "Learners can create lessons" on public.lessons;

-- =====================================================================
-- Alteração 004: conta nova já começa com a lista de exercícios
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo
-- e clique em "Run". (Pode rodar de novo sem problema.)
-- =====================================================================

-- Quando alguém se cadastra, copia os exercícios da conta principal
-- (nome e grupo muscular) para a conta nova. É uma CÓPIA: cada pessoa edita
-- e exclui os seus sem mexer nos dos outros.
-- As observações (notes) não são copiadas, porque são pessoais.
--
-- "security definer" = roda com permissão do dono do banco. É preciso porque
-- o RLS não deixa um usuário ler os exercícios de outro.
create or replace function public.copy_exercises_to_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.exercises (user_id, name, muscle_group)
  select new.id, exercises.name, exercises.muscle_group
  from public.exercises
  join auth.users on users.id = exercises.user_id
  where users.email = 'douglasonunes@gmail.com'; -- conta principal
  return new;
exception when others then
  -- Se a cópia falhar, o cadastro continua (a conta só começa vazia)
  raise warning 'Exercícios não copiados: %', sqlerrm;
  return new;
end;
$$;

-- Ninguém chama essa função direto pelo app; só o gatilho abaixo
revoke execute on function public.copy_exercises_to_new_user() from public, anon, authenticated;

-- Gatilho (trigger): roda a função logo depois de cada cadastro
drop trigger if exists copy_exercises_on_sign_up on auth.users;
create trigger copy_exercises_on_sign_up
  after insert on auth.users
  for each row execute function public.copy_exercises_to_new_user();

-- Contas que já existem e ainda não têm nenhum exercício também recebem a lista
insert into public.exercises (user_id, name, muscle_group)
select new_users.id, exercises.name, exercises.muscle_group
from public.exercises
join auth.users as owner on owner.id = exercises.user_id
cross join auth.users as new_users
where owner.email = 'douglasonunes@gmail.com'
  and not exists (
    select 1 from public.exercises as existing where existing.user_id = new_users.id
  );

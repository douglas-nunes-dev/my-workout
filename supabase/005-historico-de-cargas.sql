-- =====================================================================
-- Alteração 005: histórico de cargas (aba "Cargas")
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo
-- e clique em "Run". (Rodar ANTES de publicar o código novo.
-- Pode rodar de novo sem problema.)
-- =====================================================================

-- Cada linha = carga de um exercício, em um treino, a partir de um dia
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  -- Sem "references" de propósito: ao excluir o treino, o histórico continua
  workout_id uuid not null,
  weight_kg numeric not null,
  logged_on date not null,
  -- Uma carga por dia: corrigir um erro de digitação no mesmo dia troca o valor
  unique (workout_id, exercise_id, logged_on)
);

-- Segurança (RLS): cada usuário só vê e altera o próprio histórico
alter table public.weight_logs enable row level security;

drop policy if exists "Dono acessa seu histórico de cargas" on public.weight_logs;
create policy "Dono acessa seu histórico de cargas" on public.weight_logs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select, insert, update, delete on public.weight_logs to authenticated;


-- Anota a carga no histórico sempre que ela muda no treino
create or replace function public.log_weight()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  last_weight numeric;
begin
  -- Sem carga (vazio ou zero): nada para anotar
  if new.weight_kg is null or new.weight_kg <= 0 then
    return new;
  end if;

  select weight_logs.weight_kg into last_weight
  from public.weight_logs
  where weight_logs.workout_id = new.workout_id
    and weight_logs.exercise_id = new.exercise_id
  order by weight_logs.logged_on desc
  limit 1;

  -- Editar o treino grava a lista de novo; se a carga é a mesma, não anota
  if last_weight = new.weight_kg then
    return new;
  end if;

  insert into public.weight_logs (user_id, exercise_id, workout_id, weight_kg, logged_on)
  values (
    new.user_id, new.exercise_id, new.workout_id, new.weight_kg,
    (now() at time zone 'America/Sao_Paulo')::date
  )
  on conflict (workout_id, exercise_id, logged_on)
  do update set weight_kg = excluded.weight_kg;

  return new;
end;
$$;

drop trigger if exists log_weight_on_change on public.workout_exercises;
create trigger log_weight_on_change
  after insert or update on public.workout_exercises
  for each row execute function public.log_weight();


-- Resumo usado pela tela: primeira e última carga de cada exercício em cada treino.
-- "security_invoker" = a view respeita o RLS de quem está consultando.
create or replace view public.weight_progress with (security_invoker = true) as
select
  workout_id,
  exercise_id,
  (array_agg(weight_kg order by logged_on))[1] as first_weight,
  (array_agg(weight_kg order by logged_on desc))[1] as last_weight,
  min(logged_on) as first_date,
  max(logged_on) as last_date
from public.weight_logs
group by workout_id, exercise_id;

grant select on public.weight_progress to authenticated;


-- Ponto de partida: as cargas de hoje
insert into public.weight_logs (user_id, exercise_id, workout_id, weight_kg, logged_on)
select user_id, exercise_id, workout_id, weight_kg, (now() at time zone 'America/Sao_Paulo')::date
from public.workout_exercises
where weight_kg > 0
  and not exists (
    select 1 from public.weight_logs as existing
    where existing.workout_id = workout_exercises.workout_id
      and existing.exercise_id = workout_exercises.exercise_id
  )
on conflict do nothing;

-- =====================================================================
-- Alteração 003: data de início do treino
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo
-- e clique em "Run". (Rodar ANTES de publicar o código novo.)
-- =====================================================================

-- A partir desta data o treino entra no lugar do anterior do mesmo dia da semana.
-- Vazio (null) = já vale.
alter table workouts
  add column if not exists start_date date;

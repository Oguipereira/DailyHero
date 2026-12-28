-- Excluir conta (exigência da App Store e do Google Play).
-- A pessoa logada apaga a própria conta. Como as tabelas usam "on delete cascade",
-- apagar o usuário apaga junto: perfil, crianças, vínculos, registros, lições e observações.
-- Só funciona para a própria conta: a função usa auth.uid() e não recebe nenhum id de fora.

create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  eu uuid := auth.uid();
begin
  if eu is null then
    raise exception 'Entre na sua conta para excluí-la.';
  end if;
  delete from auth.users where id = eu;
end;
$$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

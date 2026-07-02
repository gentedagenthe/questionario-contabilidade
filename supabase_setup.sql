create table candidatos_processos (
  id uuid primary key default gen_random_uuid(),
  nome text,
  cpf text,
  email text,
  telefone text,
  idade text,
  estado_civil text,
  filhos text,
  cidade text,
  bairro text,
  mora_com text,
  escolaridade text,
  situacao_atual text,
  experiencia_administrativa text,
  experiencia_contabil text,
  tempo_experiencia text,
  emissao_certidoes text,
  emissao_alvaras text,
  contratos_prestacao_servico text,
  certificados_digitais text,
  detalhamento_atividades text,
  pacote_office text,
  organizacao_documental text,
  motivacao text,
  pretensao_salarial text,
  disponibilidade_horario text,
  como_soube text,
  status text default 'Novo',
  criado_em timestamptz default now()
);

alter table candidatos_processos enable row level security;

create policy "Permitir insercao publica"
  on candidatos_processos for insert
  to anon
  with check (true);

create policy "Permitir leitura publica"
  on candidatos_processos for select
  to anon
  using (true);

create policy "Permitir atualizacao publica"
  on candidatos_processos for update
  to anon
  using (true);

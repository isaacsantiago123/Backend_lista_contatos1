create table contatos (
  id bigint generated always as identity primary key,
  nome text not null,
  email text default '',
  telefone text not null,
  criado_em timestamptz default now()
);

-- Protege a tabela: só o backend (chave service_role) consegue acessar
alter table contatos enable row level security;

insert into contatos (nome, email, telefone) values
  ('Ana Souza', 'ana@email.com', '(85) 99999-1111'),
  ('Bruno Lima', 'bruno@email.com', '(85) 98888-2222');

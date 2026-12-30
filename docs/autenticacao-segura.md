# Plano de autenticação segura — NOSKCAJ

Este documento define a arquitetura a implementar antes de existir registo ou início de sessão real. **Não ativa autenticação nem recolhe credenciais.**

## Estado atual

- A página `conta.html` é uma demonstração local.
- O perfil, favoritos, carrinho e preferências podem estar guardados no navegador.
- GitHub Pages serve ficheiros estáticos; não é um local seguro para guardar segredos, validar permissões ou gerir sessões privadas.
- Não existem contas reais, palavras-passe, recuperação de conta ou sincronização entre dispositivos.

## Arquitetura necessária antes do lançamento

1. **Serviço de autenticação gerido:** registo, verificação de email, início/fim de sessão e recuperação de acesso tratados por um fornecedor de autenticação reconhecido.
2. **Backend privado:** operações privilegiadas passam pelo servidor; nunca colocar chaves secretas no JavaScript público.
3. **Sessões:** usar mecanismos de sessão seguros fornecidos pelo serviço, com cookies protegidos quando suportados; não guardar tokens de longa duração em `localStorage`.
4. **Autorização por utilizador:** cada registo de perfil, favoritos e encomendas tem um identificador de utilizador. O servidor verifica a propriedade em todas as operações.
5. **Permissões mínimas:** utilizadores só consultam e alteram os próprios dados. A interface nunca decide quem é administrador.
6. **Proteções:** limitação de tentativas, validação no servidor, proteção contra abuso, registos de segurança sem palavras-passe ou tokens e procedimento de resposta a incidentes.
7. **Privacidade:** recolher apenas os dados indispensáveis, explicar a finalidade e retenção, permitir exportação e eliminação através de um processo verificado.
8. **Testes antes de publicar:** testar acesso entre contas, recuperação, sessões expiradas, permissões, abuso de endpoints e exposição acidental de segredos.

## Modelo de dados futuro (rascunho)

- `profiles`: identificador igual ao ID da identidade autenticada; nome de apresentação e preferências não sensíveis.
- `favorites`: utilizador + ID de produto; chave única composta para evitar duplicados.
- `recent_views`: utilizador + ID de produto + data; retenção limitada e opção de desativar.
- `orders`: só criadas pelo backend após um processo comercial autorizado; acesso limitado ao respetivo titular e a funções administrativas autorizadas.

Cada tabela precisa de políticas de acesso no servidor/base de dados. Uma coluna `user_id` sem políticas não é proteção suficiente.

## Migração dos dados locais

A migração de favoritos e preferências deste navegador deve ser opcional, explícita e validada pelo servidor depois do início de sessão. Não importar encomendas de demonstração como encomendas reais. Não migrar dados automaticamente.

## Critérios de aprovação

- [ ] Nenhum segredo no repositório público ou no bundle do navegador.
- [ ] As políticas impedem a leitura e alteração dos dados de outra conta.
- [ ] Recuperação e verificação de conta testadas.
- [ ] Sessões e permissões testadas em dispositivos diferentes.
- [ ] Exportação e eliminação verificadas.
- [ ] Política de privacidade, termos e responsabilidades revistos por um adulto responsável antes de qualquer atividade comercial.

**Até todos os critérios estarem concluídos, manter a conta como demonstração e não pedir palavras-passe, emails, moradas ou dados de pagamento nesta página.**


## Separação futura entre administrador e cliente

A interface planeada deve distinguir pelo menos dois papéis, atribuídos e validados exclusivamente no servidor:

- `admin`: acesso administrativo autorizado ao catálogo, fornecedores, configurações e operações de gestão. Ações sensíveis devem ser registadas e sujeitas a permissões específicas.
- `customer`: acesso apenas ao próprio perfil, favoritos, preferências e encomendas. Não pode consultar dados de outros clientes nem ferramentas administrativas.

A página `painel-admin.html` é apenas um agrupador visual de ferramentas de demonstração. Os links, páginas ocultas, nomes de ficheiro e verificações JavaScript não constituem segurança. Antes de ativar estes papéis, implementar autenticação no backend, autorização em cada endpoint e políticas de acesso na base de dados; testar também tentativas de acesso direto às rotas administrativas com uma conta de cliente.

## Terceiro papel — moderador

Além de `admin` e `customer`, o modelo prevê `moderator` para revisão de denúncias e moderação de conteúdo. O moderador não deve gerir catálogo comercial, fornecedores, pagamentos ou papéis, e só pode consultar os dados mínimos necessários à moderação. A matriz completa e os testes de aceitação estão em `docs/permissoes-e-papeis.md`. A página `gestao-permissoes-demo.html` é apenas informativa; não atribui papéis nem protege rotas.


## Modelo de dados e políticas RLS — fase de preparação

O desenho SQL está em `docs/database-identity-access.sql` e a explicação em `docs/estrutura-base-dados.md`. Prevê:
- perfil e preferências separados por utilizador;
- favoritos com chave única por utilizador/produto;
- papéis `customer`, `moderator` e `admin` numa tabela do schema privado;
- RLS com `auth.uid()` em todas as tabelas expostas;
- criação automática do perfil e papel inicial `customer` através de trigger interno.

Este SQL não foi executado. O projeto Supabase VibeHub existente não pertence a esta loja e não foi alterado. Antes de ativar, criar um projeto NOSKCAJ autorizado, converter o desenho numa migração com a CLI, rever grants e políticas e executar testes de isolamento para duas contas distintas. A chave `service_role` nunca pode estar no frontend.

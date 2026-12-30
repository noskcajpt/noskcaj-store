# Autenticação — NOSKCAJ\n\n## Implementação atual (30-12-2026)\n\n- O cliente browser Supabase está em `js/supabase-client.js` e utiliza apenas a chave pública `sb_publishable`.\n- `auth.html` e `js/auth.js` implementam registo, início/fim de sessão, edição do nome e destino preferido.\n- As sessões persistem através do cliente Supabase. O comportamento de confirmação por email depende das definições Auth do projeto.\n- `js/favorites-sync.js` sincroniza favoritos autenticados com `public.favorites`; favoritos locais antigos só são importados após ação explícita.\n- O catálogo é lido de `public.products`, com fallback para os dados estáticos.\n- `current_user_role()` apenas devolve o papel da própria sessão. A tabela interna de papéis não é exposta.\n- O painel e o editor administrativo continuam públicos e não devem ser usados para operações reais; a autorização do servidor para mutações administrativas ainda não está implementada.\n\n## Limites de segurança\n\nA chave `sb_publishable` pode estar no cliente porque as permissões reais são impostas por RLS. Nunca publicar `service_role`, chaves secretas, passwords ou tokens. Antes de qualquer uso real, testar isolamento entre contas, recuperação de acesso, confirmação de email e proteção das rotas e operações administrativas.\n\n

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


## Autorização de catálogo

As políticas de escrita de `public.products` exigem o papel `admin` consultado a partir de `private.user_roles`. A função `current_user_role()` só consulta o ID da sessão atual e não recebe IDs arbitrários. O Advisor apresenta um aviso sobre a execução autenticada de uma função SECURITY DEFINER; este endpoint foi intencionalmente limitado a devolver o papel da própria sessão, e não executa mutações. A tabela de papéis permanece inacessível diretamente aos clientes.

## Configuração manual pendente

No Supabase Authentication → URL Configuration:
- Site URL: `https://noskcajpt.github.io/noskcaj-store/`
- Redirect URL: `https://noskcajpt.github.io/noskcaj-store/auth.html`

Confirmar também que o fornecedor Email está ativo. A confirmação de email pode estar ativa e, nesse caso, o utilizador tem de seguir a mensagem de confirmação antes de iniciar sessão.


## Revisão de segurança — 30-12-2026

- `public.current_user_role()` executa agora como `SECURITY INVOKER`, sem privilégios elevados.
- `private.user_roles` mantém RLS ativo e a política `Users can read own role` limita a leitura a `auth.uid() = user_id`.
- A função não recebe um ID de utilizador e não permite alterar papéis.
- A verificação Security Issues do Supabase terminou sem findings após esta alteração.
- As páginas administrativas estáticas do GitHub Pages continuam a não ser rotas protegidas pelo servidor. A segurança efetiva dos dados é aplicada pelas políticas RLS; não colocar dados reais nas ferramentas locais de demonstração.


## Recuperação de palavra-passe
A página pública `auth.html` solicita a recuperação com `resetPasswordForEmail`, redireciona para a própria página e apresenta o formulário de nova palavra-passe quando recebe o evento `PASSWORD_RECOVERY`. A atualização é feita com `updateUser({ password })`. A resposta visível ao pedido de recuperação é genérica para reduzir a enumeração de contas. O URL de redirecionamento da página tem de estar autorizado em Supabase Auth. O envio de emails depende da configuração do serviço de email do projeto.

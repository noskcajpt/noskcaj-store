# Estrutura de base de dados — NOSKCAJ

## Estado atual
O projeto Supabase **noskcaj-store** está ativo e ligado à integração. A primeira migração foi aplicada e verificada em 30-12-2026.

Projeto Supabase: `dzdimaeeosqwwzeuljvs` (região `eu-west-1`).

## Tabelas implementadas
- `public.profiles`: perfil ligado a `auth.users`, com nome de apresentação.
- `public.user_preferences`: destino preferido (PT/BR/AO) e histórico desativado por defeito.
- `public.products`: catálogo público de demonstração, com preço ilustrativo e indicador de ativo.
- `public.favorites`: favoritos privados por utilizador, com chave composta.
- `private.user_roles`: papel interno (`customer`, `moderator`, `admin`), fora da Data API.

## Segurança aplicada
- RLS ativada nas quatro tabelas de `public` e na tabela interna de papéis.
- Políticas de perfil, preferências e favoritos restringem operações ao próprio `auth.uid()`.
- Catálogo permite leitura apenas de produtos ativos; não permite escrita pública.
- O trigger interno cria perfil, preferências e papel inicial `customer` quando é criada uma conta Auth.
- A função do trigger está no schema `private`, com `search_path = ''` e execução revogada para clientes.
- A função preexistente `public.rls_auto_enable()` teve execução revogada para `PUBLIC`, `anon` e `authenticated`, após o Advisor identificar que era uma função SECURITY DEFINER exposta.
- Não existem tabelas de pagamentos, moradas, encomendas reais ou credenciais de fornecedores.

## Verificação realizada
- As quatro tabelas públicas foram listadas após a migração.
- RLS está ativa em todas.
- Advisor de segurança deixou de reportar a função pública executável.
- Permanece um aviso informativo porque `private.user_roles` não tem políticas: isto é intencional, pois os clientes não devem aceder diretamente a papéis.
- Ainda faltam testes funcionais com contas de teste distintas e validação de Auth no fluxo do site.

## Integração da aplicação\n- `auth.html` usa Supabase Auth para registo, login e logout.\n- `public.current_user_role()` permite ao utilizador autenticado consultar apenas o seu próprio papel; a função é SECURITY DEFINER, tem `search_path` vazio, não aceita parâmetros e não pode ser executada por `anon`. O Advisor assinala a execução por `authenticated`; é intencional e limitada a devolver o papel da própria sessão. Não deve ser usada como substituto de autorização no servidor.\n- `js/supabase-catalog.js` lê os produtos ativos e mantém o catálogo estático como fallback.\n- `js/favorites-sync.js` sincroniza favoritos por `auth.uid()` e preserva favoritos locais para importação explícita.\n- Foi criado índice em `favorites(product_id)` para a chave estrangeira.\n\n## Próximas fases
1. Preparar catálogo de demonstração e sincronização segura entre o site e a tabela `products`.
2. Implementar Auth e sessão no site, sem expor chaves secretas.
3. Testar isolamento de perfis e favoritos com contas de teste.
4. Só depois avaliar outras funcionalidades de demonstração.

## Limites
O site permanece um projeto de aprendizagem/demonstração. Não estão ativos pagamentos, compras, cumprimento de encomendas, contratos ou integração real com fornecedores. Não colocar chaves secretas ou credenciais no repositório. Qualquer futura operação comercial deve ser acompanhada por um adulto responsável e por revisão adequada de segurança, privacidade e obrigações legais.


## Políticas administrativas do catálogo
- Foram concedidos INSERT/UPDATE/DELETE de `public.products` ao papel PostgreSQL `authenticated`, mas cada operação tem política RLS que exige `public.current_user_role() = 'admin'`.
- Clientes e moderadores não podem escrever no catálogo.
- A função de consulta de papel é limitada ao utilizador autenticado atual; a tabela `private.user_roles` não é diretamente acessível pelo cliente.
- Nenhum utilizador foi promovido a administrador automaticamente.
- O Advisor mantém um aviso sobre a função SECURITY DEFINER autenticada; a função não aceita argumentos e só devolve o papel da própria sessão.

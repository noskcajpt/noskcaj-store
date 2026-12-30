# Autenticação e segurança — NOSKCAJ

## Estado atual

- O projeto Supabase dedicado à NOSKCAJ está ligado ao cliente público em `js/supabase-client.js`. Só a chave publishable está no browser; chaves secretas e `service_role` não devem ser publicadas.
- `auth.html` e `js/auth.js` suportam registo, início/fim de sessão, atualização do perfil e destino preferido, pedido de recuperação por email e definição de nova palavra-passe.
- A confirmação de email e o envio de mensagens dependem da configuração Auth e do fornecedor de email do projeto.
- `js/favorites-sync.js` sincroniza favoritos com `public.favorites` para a sessão autenticada. Favoritos locais anteriores só devem ser importados com ação explícita.
- `public.profiles`, `public.user_preferences`, `public.favorites` e `public.products` usam RLS. A tabela interna `private.user_roles` não é diretamente exposta ao cliente.
- A função `current_user_role()` devolve apenas o papel da sessão atual. O papel inicial atribuído pelo trigger é `customer`; não foi atribuído papel de administrador.
- A Edge Function `admin-catalog` exige sessão autenticada e papel `admin`; as políticas RLS também limitam as operações administrativas.
- O catálogo remoto é lido de `public.products`, com fallback para `js/products.js` quando necessário.
- As páginas HTML administrativas continuam publicadas no GitHub Pages e não são, por si só, rotas privadas. Não guardar nelas dados reais, credenciais ou informação de clientes.

## Limites e requisitos antes de qualquer utilização real

1. Confirmar no Supabase Authentication → URL Configuration:
   - Site URL: `https://noskcajpt.github.io/noskcaj-store/`
   - Redirect URL: `https://noskcajpt.github.io/noskcaj-store/auth.html`
2. Confirmar que o fornecedor Email está ativo e que os emails de confirmação/recuperação estão corretamente configurados.
3. Validar o isolamento de duas contas distintas, recuperação, expiração de sessão, favoritos e permissões.
4. Rever políticas RLS, Edge Functions, limites de utilização e logs sem expor palavras-passe, tokens ou segredos.
5. Manter as operações de administração e a atribuição de papéis sob controlo de um adulto responsável.
6. Antes de atividade comercial, rever privacidade, retenção, termos, pagamentos, impostos, devoluções e obrigações legais com um adulto responsável.

## Papéis

- `customer`: gere o próprio perfil, preferências e favoritos.
- `moderator`: papel previsto para moderação futura; não deve gerir catálogo, fornecedores, pagamentos ou papéis.
- `admin`: operações administrativas autorizadas, atribuídas apenas por processo confiável no servidor.

Nunca confiar num papel enviado pelo browser. O servidor/base de dados deve validar a identidade e a autorização em cada operação. Um link escondido ou uma página com nome “admin” não é uma medida de segurança.

## Recuperação de palavra-passe

A página `auth.html` usa `resetPasswordForEmail` e redireciona para a própria página. Ao receber `PASSWORD_RECOVERY`, apresenta um formulário que usa `updateUser({ password })`. A resposta visível ao pedido de recuperação é genérica para reduzir enumeração de contas. O URL de redirecionamento tem de estar autorizado no Supabase.

## Encomendas e pagamentos

Não existe checkout comercial, processamento de pagamentos, tabela de encomendas reais, ligação a transportadoras ou criação automática de pedidos a fornecedores. As encomendas atualmente existentes são demonstrações locais no navegador e não devem ser tratadas como vendas reais.

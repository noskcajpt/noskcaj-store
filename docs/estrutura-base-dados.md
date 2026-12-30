# Estrutura de base de dados — NOSKCAJ

## Estado
Este é o desenho técnico da próxima fase, ainda não ligado a uma base de dados. O único projeto Supabase atualmente visível na conta ligada chama-se VibeHub; não foi alterado nem reutilizado para a NOSKCAJ. Não foi criado um projeto novo nem ativado qualquer serviço pago.

O ficheiro SQL em [database-identity-access.sql](database-identity-access.sql) é uma referência para revisão. Não o executar diretamente em produção. Quando existir um projeto NOSKCAJ próprio e autorizado, converter o desenho numa migração criada com a Supabase CLI e testar antes de aplicar.

## Tabelas
- `profiles`: nome de apresentação e ID ligado à conta Auth.
- `user_preferences`: destino preferido e opção de histórico desativada por defeito.
- `favorites`: favoritos por utilizador, com chave única utilizador/produto.
- `private.user_roles`: papel do utilizador (`customer`, `moderator`, `admin`) num schema não exposto pela Data API.

## Regras de segurança
- RLS ativada em todas as tabelas do modelo.
- Cada política usa `auth.uid()` para restringir os registos ao proprietário.
- Perfil: o cliente só pode alterar o nome de apresentação; não pode atribuir papéis.
- Papéis: o cliente não tem permissões de leitura ou escrita direta. A atribuição de `admin` e `moderator` é uma operação de backend confiável.
- O trigger interno cria automaticamente o perfil e o papel inicial `customer`.
- A função do trigger está num schema privado, tem `search_path = ''` e execução revogada para clientes.
- Não existem tabelas para moradas, pagamentos ou encomendas reais nesta fase.

## Testes obrigatórios antes de ativar
1. Conta A consegue consultar e alterar apenas o próprio perfil.
2. Conta A não consegue consultar nem alterar perfil da conta B.
3. Conta A só consegue gerir os próprios favoritos e preferências.
4. Tentativas de inserir ou alterar `user_id` para o ID da conta B são recusadas.
5. Conta cliente não consegue ler ou alterar `private.user_roles`.
6. Registo Auth cria um perfil e um papel `customer`, sem duplicados.
7. Visitante sem sessão não consegue ler nem escrever dados privados.
8. Executar testes pgTAP/RLS e rever os avisos de segurança do Supabase.

## Limites atuais
O site continua em GitHub Pages e a conta é uma demonstração local. Esta fase não cria login, não recolhe emails/palavras-passe e não sincroniza dados. Não colocar chaves secretas ou credenciais no repositório. A ativação futura deve ser acompanhada por um adulto responsável e por revisão das obrigações de privacidade e segurança.

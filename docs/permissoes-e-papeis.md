# Papéis e permissões — NOSKCAJ

## Estado

Este documento é uma especificação. Não existem contas reais, papéis atribuídos, login ou autorização ativa. O GitHub Pages publica ficheiros estáticos e não consegue proteger as páginas administrativas.

## Papéis

### `admin`
- Gerir catálogo, categorias, fornecedores, configurações e operações administrativas.
- Gerir papéis apenas com autorização reforçada e registo de auditoria.
- Consultar dados operacionais apenas quando necessários à função.
- Não deve consultar credenciais nem dados de pagamento completos.

### `moderator`
- Rever denúncias e conteúdo reportado.
- Ocultar ou sinalizar conteúdo segundo regras documentadas.
- Não pode gerir fornecedores, pagamentos, catálogo comercial ou papéis.
- Deve ter acesso apenas aos dados mínimos necessários para moderar.

### `customer`
- Gerir o próprio perfil, favoritos e preferências.
- Consultar apenas as próprias encomendas.
- Não pode aceder a ferramentas administrativas ou dados de outras contas.

## Matriz resumida

| Ação | admin | moderator | customer |
|---|---|---|---|
| Editar o próprio perfil | Sim | Sim | Sim |
| Ver encomendas próprias | Sim | Sim, se necessário | Sim |
| Ver encomendas de terceiros | Acesso justificado | Não | Não |
| Gerir catálogo e categorias | Sim | Não | Não |
| Gerir fornecedores | Sim | Não | Não |
| Moderar conteúdo | Sim | Sim | Não |
| Alterar papéis | Sim, com verificação reforçada | Não | Não |

## Regras técnicas obrigatórias

1. O servidor obtém a identidade a partir da sessão autenticada; nunca aceita `role` enviado pelo browser como prova.
2. O papel é mantido numa tabela protegida e alterável apenas por operação administrativa autorizada.
3. Aplicar autorização em todos os endpoints e políticas RLS nas tabelas com dados por utilizador.
4. A conta não pode alterar o próprio papel nem criar outro administrador.
5. Operações privilegiadas devem ter registos de auditoria com autor, ação, alvo e data; nunca incluir palavras-passe, tokens ou segredos.
6. Aplicar privilégio mínimo, validação de entrada, limites de tentativas e proteção contra abuso.
7. Testar acessos diretos às rotas e APIs com cada papel, incluindo contas diferentes e sessões expiradas.

## Testes de aceitação

- [ ] Cliente A não consegue ler nem alterar dados do Cliente B.
- [ ] Cliente não consegue executar ações administrativas mesmo chamando diretamente a API.
- [ ] Moderador não consegue alterar catálogo, fornecedores ou papéis.
- [ ] Moderador só vê dados necessários à moderação.
- [ ] Administrador sem autorização reforçada não consegue alterar papéis.
- [ ] Tentativas negadas são registadas sem expor segredos.
- [ ] O acesso é revogado após terminar/expirar a sessão.

## Implementação

A interface `gestao-permissoes-demo.html` apenas apresenta este modelo. Não usar dados locais ou controlos JavaScript como mecanismo de segurança. A implementação real deve ocorrer num backend privado com autenticação, autorização e políticas de base de dados testadas.

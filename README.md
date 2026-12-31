# NOSKCAJ Store

Loja online em desenvolvimento para Portugal, Brasil e Angola.

## Estado atual
- Comparação lado a lado de até quatro produtos, guardada localmente, com comparação de categoria, preço ilustrativo, disponibilidade indicada, variantes e descrição.
- Interface responsiva com favicon da marca.
- Acessibilidade: ligação para saltar diretamente ao conteúdo em todas as páginas, foco de teclado bem visível, navegação principal identificada e respeito pela preferência do sistema para reduzir animações.
- `robots.txt` e `sitemap.xml` para orientar a indexação das páginas públicas.
- Catálogo com 15 produtos de demonstração.
- Pesquisa, filtros por categoria/preço, ordenação e filtros partilháveis por URL.
- Lista de favoritos guardada localmente no dispositivo, sem conta ou servidor, com página dedicada `favoritos.html`.
- Histórico local dos últimos oito produtos vistos, com recomendações na página inicial e nas fichas de produto.
- Melhorias de experiência: pesquisa tolerante a acentos e espaços, filtros de preço progressivos, validação imediata no editor, estados skeleton reais para imagens e aviso quando um carregamento demora mais do que o esperado.
- Feedback imediato no carrinho e nos favoritos; ordenação e destino com valores predefinidos.
- Carrinho local de demonstração com gestão de quantidades.
- Página `checkout.html` com pré-visualização das etapas futuras, sem recolha de dados ou pagamentos.
- Resumo do estado do catálogo no editor: produtos com disponibilidade indicada como confirmada, por validar e indisponíveis/pausados.
- Ficha de fornecedor por produto: nome, SKU, custo e portes internos, disponibilidade manual, prazos, variantes e URL de origem; os campos começam por confirmar e não sincronizam stock automaticamente.
- Gestão local de encomendas de demonstração em `gestao-encomendas.html`, com estados, histórico datado de alterações, tracking fictício e cálculo de margem estimada.
- Editor local em `admin-catalogo.html` para pesquisar, agrupar por categoria, pré-visualizar imagens, editar, importar, exportar e restaurar o catálogo publicado. As alterações só chegam ao site após substituir `js/products.js` no GitHub. Inclui modelo CSV, exportação de cópia CSV do catálogo completo e importação por ID: produtos com ID existente são atualizados e IDs novos são acrescentados ao rascunho.
- Diretório local de fornecedores em `admin-catalogo.html`: permite registar nomes livres, região, categorias, tipo de integração e classificação; pesquisa e filtros por região, estado de validação e integração; os fornecedores recomendados aparecem primeiro. O diretório não é uma lista mundial completa nem verifica automaticamente empresas: os registos e classificações são locais e exigem validação independente.
- Seletor de destino (Portugal, Brasil e Angola), guardado neste dispositivo; os preços permanecem em euros.

## Importação CSV
1. No editor, descarrega o modelo CSV.
2. Preenche as colunas obrigatórias `id`, `name`, `category`, `price` e `image`. Mantém as restantes colunas para os dados opcionais.
3. Guarda o ficheiro em CSV e importa-o no editor.
4. Os IDs existentes são atualizados; IDs novos são acrescentados. IDs repetidos no mesmo ficheiro são rejeitados.
5. Revê o catálogo e exporta `products.js` apenas quando estiver correto.

O campo `variants` usa a barra vertical (`|`) para separar opções; na ficha do produto, as opções podem ser selecionadas e acompanham o carrinho e a encomenda de demonstração. A loja também filtra pela disponibilidade manual registada no catálogo. Os valores de fornecedor são dados manuais e não sincronizam stock nem fazem encomendas.

## Utilização do editor de catálogo
1. Abre `admin-catalogo.html`.
2. Edita, adiciona, elimina ou importa produtos.
3. Confirma a miniatura da imagem e guarda o rascunho neste dispositivo ou exporta `products.js`.
4. Usa **Restaurar catálogo publicado** para descartar o rascunho local e recuperar a versão atualmente publicada.
5. Substitui `js/products.js` no GitHub pelo ficheiro exportado.
6. Confirma a loja e as páginas de produto.

A exportação CSV permite criar uma cópia integral do catálogo para folha de cálculo. A importação rejeita cabeçalhos repetidos/desconhecidos e linhas com número de campos diferente.

O editor não tem autenticação nem publica alterações automaticamente. Não introduzas dados pessoais, palavras-passe ou dados de clientes.

## Dados de fornecedor
- A ficha de cada produto guarda apenas dados introduzidos manualmente no catálogo.
- O estado de disponibilidade não é uma ligação em tempo real: deve ser verificado junto do fornecedor antes de qualquer operação.
- Custos e prazos são estimativas internas; os custos de aquisição e portes ficam apenas no editor local e não são apresentados na ficha pública do produto.
- Não existe sincronização automática, criação de pedidos ao fornecedor nem tracking real.

## Antes de vender
- Confirmar fornecedores, qualidade, stock e entregas em cada país.
- Substituir preços e câmbios ilustrativos por preços reais.
- Configurar pagamentos legalmente disponíveis e adequados à empresa/responsável.
- Preparar privacidade, cookies, termos, devoluções, impostos e alfândega.
- Nunca recolher dados de pagamento nesta versão estática.

GitHub Pages: ativar em Settings → Pages → Deploy from a branch → main → /(root).

## Nove princípios de experiência aplicados
1. **Lei de Postel:** pesquisa tolerante a acentos, espaços e formatos de preço com vírgula decimal.
2. **Ilusão do trabalho:** a importação do catálogo mostra etapas reais de leitura, validação e aplicação, sem percentagens inventadas.
3. **Validação na hora:** o editor valida nome, preço e caminho da imagem enquanto os campos são preenchidos.
4. **Mostrar aos poucos:** os filtros de preço ficam recolhidos até serem necessários.
5. **Tela esqueleto:** as imagens dos cartões mostram um estado de carregamento enquanto carregam.
6. **Interface otimista:** carrinho e favoritos atualizam localmente de imediato.
7. **Regra dos 0,1 segundos:** as ações apresentam confirmação imediata e acessível.
8. **Efeito do padrão:** Portugal, ordenação por destaque e quantidade inicial de uma unidade são valores predefinidos.
9. **Espera com prazo:** imagens que continuam a carregar após cinco segundos apresentam um aviso; o prazo só começa quando a imagem entra na área visível.


## Gestão integrada de fornecedores e catálogo

Na página `admin-catalogo.html`, o editor de produtos permite selecionar um fornecedor já registado no diretório local. A seleção preenche o nome do fornecedor e o respetivo site oficial; a referência/SKU, os custos, os portes, a disponibilidade, os prazos e as variantes continuam a ser confirmados individualmente para cada produto.

O botão **Analisar catálogo** gera um relatório local com:
- produtos associados a fornecedores registados;
- produtos sem fornecedor, SKU, custo ou portes;
- disponibilidade ainda por confirmar;
- comparação dos fornecedores registados pelo número de produtos associados e pela avaliação manual;
- lista dos produtos que precisam de atenção.

O relatório não consulta serviços externos, não confirma stock, não verifica a qualidade de fornecedores e não calcula impostos ou rentabilidade final. A classificação dos fornecedores permanece manual. A seleção do fornecedor não ativa qualquer integração nem envia encomendas.



## Segunda fase — área pessoal de demonstração

A página `conta.html` mantém um perfil local de demonstração separado da conta autenticada. A conta Supabase permite registo e sessão, perfil, destino preferido e favoritos sincronizados. O histórico de encomendas continua a mostrar apenas encomendas locais marcadas como demonstração; não existe ainda uma tabela de encomendas reais nem checkout comercial.

A área pessoal inclui também um histórico de encomendas de teste, em modo de leitura, que só apresenta registos marcados como demonstração no navegador atual. Foram adicionados controlos para apagar o histórico de teste e o perfil local, ambos com confirmação. Isto continua sem autenticação real ou sincronização entre dispositivos.


### Preferências locais da área pessoal
A área pessoal permite ativar/desativar o histórico de produtos vistos e apagá-lo manualmente. A preferência é guardada em `noskcaj-demo-preferences-v1`; quando o histórico está desativado, novas visitas não são registadas. A alteração é apenas local, não cria perfil autenticado e não envia dados para servidores.


### Exportação dos dados locais
Na área pessoal existe a opção **Exportar os meus dados locais**, que gera um ficheiro JSON com o perfil de demonstração, preferências, favoritos, produtos vistos e carrinho deste navegador. O ficheiro é criado localmente e não é enviado para qualquer servidor. Não inclui histórico de encomendas, credenciais, dados de pagamento ou dados de clientes.


## Autenticação e segurança — estado atual

O projeto NOSKCAJ tem um projeto Supabase próprio ligado ao cliente público do browser. `auth.html` e `js/auth.js` suportam registo, início/fim de sessão, edição de nome e destino, recuperação de palavra-passe e apresentação do papel devolvido por `current_user_role()`. `js/favorites-sync.js` sincroniza favoritos de utilizadores autenticados; a importação dos favoritos antigos exige ação explícita. As tabelas expostas usam RLS e a gestão de papéis permanece no schema privado. O papel inicial é `customer`; não foi atribuído papel de administrador.

A autorização das mutações do catálogo é validada na Edge Function `admin-catalog` e novamente pelas políticas RLS. Apesar disso, as páginas HTML do painel e do editor continuam acessíveis como páginas estáticas; não devem guardar dados sensíveis nem ser confundidas com um painel comercial protegido. A configuração de URLs e email do Supabase e os testes de sessão/recuperação continuam na lista de validação final.


## Comparação de produtos

A página `comparar.html` compara até quatro produtos lado a lado. É possível adicionar produtos a partir dos cartões e da ficha individual, remover itens e limpar a seleção. A seleção fica apenas no navegador.

## Produtos vistos recentemente

A página `recentes.html` apresenta até oito produtos vistos neste dispositivo. Permite limpar o histórico local e respeita a preferência de desativação do histórico na área pessoal. Os dados não são enviados para o servidor.

## Notas privadas de avaliação (demonstração)

As fichas de produto incluem uma área para testar uma classificação de 1 a 5 e uma nota curta. Cada nota é guardada apenas no navegador, numa chave específica do produto, e pode ser apagada pelo utilizador. Não existe publicação, envio para servidores, média pública, identificação de comprador ou validação de compra. O conteúdo é apresentado como nota privada de demonstração e não como avaliação de cliente. Avaliações públicas só deverão ser ativadas numa fase futura com contas autenticadas, verificação de encomenda, moderação, proteção contra abuso e regras de privacidade.

### Centro de notificações de demonstração
A página `conta.html` inclui uma caixa de entrada local para avisos fictícios, com contagem de não lidos, marcação individual ou em massa, eliminação de avisos e preferências por categoria. Os avisos são criados manualmente para testar a interface e ficam no armazenamento local do navegador (`noskcaj-demo-notifications-v1`). As preferências ficam em `noskcaj-demo-notification-preferences-v1`. Não existem notificações push, emails, SMS, comunicações reais nem sincronização com encomendas ou servidores.


### Registo de atividade local
A área pessoal inclui um histórico opcional das ações básicas na loja (visitas a produtos, alterações aos favoritos e adições ao carrinho). O registo vem desativado por predefinição e só começa depois de o utilizador o ativar na área pessoal. Os dados ficam no navegador, limitados aos 50 eventos mais recentes, e podem ser apagados. Não inclui dados de pagamento, moradas ou palavras-passe e não é enviado para servidores.


## Painel administrativo de demonstração

Foi criada a página `painel-admin.html` como ponto de entrada separado para as ferramentas administrativas. Apresenta atalhos para o editor de catálogo, gestão de encomendas de teste, loja pública e plano de autenticação. Os indicadores leem o catálogo publicado e os diretórios/encomendas guardados localmente neste navegador; não representam vendas, clientes nem stock em tempo real. O painel não tem autenticação e não protege as páginas ligadas. Não guardar dados reais ou credenciais nestas ferramentas.


## Relatórios de demonstração

A página `relatorios-demo.html` resume apenas encomendas marcadas como demonstração no armazenamento local do navegador: quantidade de pedidos, total e média ilustrativos, estados, produtos incluídos e margem simulada a partir dos custos registados. Não é um relatório contabilístico, não representa faturação ou lucro real e não deve ser usado para decisões comerciais. O painel administrativo inclui um atalho para esta página.

## Configurações administrativas de demonstração

A página `configuracoes-demo.html` permite experimentar um subtítulo e uma cor de destaque numa pré-visualização, escolher um destino preferido para o painel, selecionar uma densidade ilustrativa e definir um limite de alerta de teste. As preferências ficam no navegador em `noskcaj-admin-settings-demo-v1`. A página também lê e apresenta as categorias existentes no catálogo publicado. Não altera o tema, os preços, os destinos de envio nem os dados da loja pública; a edição real do catálogo continua em `admin-catalogo.html`. Não existe autenticação nem gestão de permissões.

## Terceira fase — papéis e permissões

A página `gestao-permissoes-demo.html` apresenta a matriz prevista para três papéis: `admin`, `moderator` e `customer`. A especificação técnica e os testes de aceitação estão em `docs/permissoes-e-papeis.md`. Isto não é autenticação nem autorização ativa: não cria contas ou papéis, e não protege páginas. Antes de qualquer conta real, as permissões devem ser aplicadas no backend e nas políticas de acesso à base de dados, com testes de isolamento entre utilizadores.


## Quarta fase — modelo de base de dados e isolamento de contas

Foram adicionados:
- `docs/estrutura-base-dados.md`: arquitetura de perfis, preferências, favoritos e papéis.
- `docs/database-identity-access.sql`: SQL de referência com RLS, políticas de propriedade, trigger de perfil e papéis num schema privado.

**Ainda não está ligado nem aplicado a uma base de dados.** O único projeto Supabase encontrado na conta ligada é o VibeHub, que não foi alterado nem reutilizado. O SQL é apenas uma referência para revisão; a ativação futura exige um projeto próprio NOSKCAJ, migração criada pela Supabase CLI e testes RLS/pgTAP. A conta no site continua em modo de demonstração.


## Integração Supabase — primeira versão

- O projeto usa o cliente browser `@supabase/supabase-js` com a chave pública `sb_publishable`. A chave pública é destinada ao cliente; nunca colocar `service_role` ou chaves secretas no frontend.
- `js/supabase-client.js` inicializa o cliente e a sessão persistente.
- `js/supabase-catalog.js` lê apenas produtos ativos de `public.products`. Se a API falhar, o catálogo estático local continua a funcionar.
- `js/favorites-sync.js` sincroniza favoritos da conta autenticada com `public.favorites`. A importação dos favoritos antigos do dispositivo é uma ação explícita na página de conta.
- `auth.html` permite criar conta de teste, iniciar/terminar sessão, editar o nome de apresentação e o destino preferido.
- `public.current_user_role()` devolve apenas o papel do utilizador autenticado; a tabela `private.user_roles` continua inacessível diretamente aos clientes.
- A página administrativa e o editor de catálogo continuam a ser ferramentas de demonstração sem autorização de servidor. O papel no frontend não protege operações administrativas. Não usar estas páginas para gerir dados reais.

### Configuração e testes pendentes
- Confirmar no Supabase Auth os URLs de redirecionamento para `https://noskcajpt.github.io/noskcaj-store/auth.html`.
- Testar registo e confirmação de email com contas de teste controladas, sessão persistente e logout.
- Testar isolamento com duas contas diferentes: perfil, preferências e favoritos.
- Atribuição de `admin` e `moderator` permanece reservada a uma operação administrativa segura; nenhum utilizador é promovido pelo frontend.
- Não existem pagamentos, moradas, encomendas reais, compras ou integrações reais de fornecedores.


### Autorização da camada de dados

- A tabela `public.products` permite leitura pública apenas de produtos ativos.
- Escrita em produtos está concedida apenas ao papel `authenticated` e protegida por políticas RLS que exigem `public.current_user_role() = 'admin'` para inserir, atualizar ou eliminar.
- `public.current_user_role()` não recebe um identificador de utilizador; consulta sempre `auth.uid()`. A função é SECURITY DEFINER, isolada com `search_path = ''`, e não pode ser executada por `anon`.
- O Supabase Advisor assinala a função porque utilizadores autenticados podem executá-la. A função foi desenhada apenas para devolver o papel da própria sessão, sem permitir alterar papéis. A tabela `private.user_roles` continua sem acesso direto dos clientes.
- A atribuição de papéis administrativos não está disponível na interface pública. Deve ser feita por um responsável autorizado através de um canal privado.

### Passos manuais de configuração Auth

No Supabase, confirmar que Email Auth está ativo e adicionar aos Redirect URLs:
`https://noskcajpt.github.io/noskcaj-store/auth.html`
O Site URL deve apontar para `https://noskcajpt.github.io/noskcaj-store/`.


## Revisão de segurança Supabase — 30-12-2026

A função `public.current_user_role()` usa agora `SECURITY INVOKER`. A tabela `private.user_roles` tem RLS e permite a cada sessão autenticada ler apenas o seu próprio papel. A função não aceita IDs arbitrários nem permite alterações de papéis. Após a alteração, a verificação de segurança do Supabase não devolveu findings.

As páginas administrativas servidas pelo GitHub Pages continuam a ser páginas estáticas de demonstração, não rotas protegidas no servidor. As políticas RLS protegem os dados da base de dados; a interface e os dados guardados no navegador não devem ser usados para gerir informação real.


## Fase de integração Supabase e testes — 30-12-2026

### 1–3. Autenticação e favoritos
- A página `auth.html` inclui pedido de recuperação por email e formulário para definir uma nova palavra-passe após o evento `PASSWORD_RECOVERY` do Supabase Auth. A resposta do pedido é genérica para não revelar se um email está registado.
- A página `conta.html` separa a conta autenticada do perfil local de demonstração e encaminha para a área de autenticação.
- A página `auth.html` permite registo e início de sessão através do Supabase Auth.
- O utilizador pode guardar o nome de apresentação e o destino preferido.
- Os favoritos são sincronizados por utilizador com RLS. A importação dos favoritos locais é uma ação explícita.
- A configuração Site URL / Redirect URL continua a exigir confirmação manual no painel Supabase, e o fluxo completo de email depende da configuração do fornecedor de email. Ainda é necessário testar com uma conta de teste controlada.

### 4–5. Administração protegida e catálogo
- A Edge Function `admin-catalog` exige JWT válido e confirma `current_user_role() = admin) no servidor.
- O endpoint permite consultar e sincronizar produtos e categorias; as políticas RLS da base de dados são a segunda barreira.
- O editor local tem uma ação para sincronizar o catálogo com Supabase, mas só uma conta administradora autorizada poderá usá-la.
- Nenhuma conta foi promovida a administrador. As páginas estáticas de demonstração continuam públicas e não devem guardar informação privada.

### 6. Categorias e variantes
- A tabela `product_categories` contém as cinco categorias iniciais.
- A tabela `products` contém `variants` como JSON array, `stock_status` e datas de atualização.
- A loja tenta carregar as categorias e produtos ativos do Supabase; em caso de falha mantém o catálogo local.

### 7–8. Fornecedores e sincronização
- A estrutura privada `private.supplier_connections` e `private.supplier_sync_logs` prepara metadados e registos técnicos sem guardar credenciais de fornecedores.
- `integracoes-demo.html` e `js/supplier-sandbox.js` validam um CSV de exemplo e simulam propostas de atualização de preço/disponibilidade.
- O simulador é dry-run: não contacta fornecedores e não altera stock nem preços remotos. Não existem integrações comerciais ativas.

### 9. Rastreio
- `rastreio-demo.html` apresenta o histórico local de estados e o código fictício registado em encomendas de demonstração.
- Não consulta transportadoras nem acompanha envios reais.

### 10. Testes
- GitHub Actions executa verificações estáticas de sintaxe JavaScript e verificações estruturais em cada push/PR.
- Os testes estáticos não substituem o teste real do registo, email, sessão, RLS ou interface no navegador.
- A migração aplicada está documentada em `supabase/migrations/20261230_catalog_supplier_sandbox.sql`.
- A função Edge versionada está em `supabase/functions/admin-catalog/index.ts`.

Estado: código e infraestrutura de demonstração implementados; configuração manual de Auth e testes com contas autorizadas continuam pendentes.


## Testes finais

A verificação automática em GitHub Actions está configurada para execução manual (`workflow_dispatch`), para que a bateria de testes seja realizada em conjunto na fase final, depois de concluídas as funcionalidades. O ficheiro `tests/quality-check.mjs` valida sintaxe JavaScript e verificações estruturais; não substitui testes de navegador, acessibilidade, segurança ou fluxos reais.


### Encomendas de demonstração sincronizadas — 30-12-2026

- A tabela `public.demo_orders` guarda apenas registos de demonstração associados a `auth.users`; a coluna `demo` tem uma restrição que só permite `true`.
- RLS permite a cada utilizador autenticado consultar, criar, atualizar ou apagar apenas as próprias encomendas de teste (`auth.uid() = user_id`).
- No checkout, uma sessão autenticada grava a encomenda na base de dados. Sem sessão, o fluxo continua local no navegador.
- `conta.html` mostra o histórico sincronizado da conta, com opção para apagar registos de demonstração.
- Os registos não incluem moradas, contactos ou dados de pagamento. Não há checkout comercial, pagamentos, expedição nem pedidos reais a fornecedores.
- Migração: `supabase/migrations/20261230_create_user_owned_demo_orders.sql`.

- `rastreio-demo.html` também consulta as encomendas de demonstração da sessão autenticada; RLS mantém o acesso limitado ao proprietário. Os registos locais continuam visíveis no mesmo dispositivo.


### Notificações de demonstração sincronizadas — 30-12-2026

- A tabela `public.user_notifications` guarda avisos de teste por utilizador, com categorias limitadas, mensagem curta e estado lido/não lido.
- RLS permite a cada conta consultar e gerir apenas os próprios avisos.
- A página `conta.html` permite criar, marcar como lido e apagar avisos sincronizados.
- Não existe envio real de email, SMS ou notificações push; os avisos são apenas dados de demonstração.
- Migração: `supabase/migrations/20261230_create_user_notifications.sql`.

- O painel `gestao-encomendas.html` inclui uma área opcional de encomendas sincronizadas. As políticas RLS permitem leitura e atualização globais apenas a administradores autorizados; clientes continuam limitados às próprias encomendas. Nenhuma conta foi promovida a administrador.


### Agente de fornecedores — primeira versão — 30-12-2026

- Página `agente-fornecedores.html` ligada ao painel administrativo.
- Importa CSV com SKU, nome, custo de fornecedor, imagem, categoria, descrição, disponibilidade, variantes e ID opcional do produto.
- Analisa linhas, identifica correspondências por ID, SKU guardado localmente ou nome, deteta duplicados e dados inválidos, sugere categoria e calcula um preço de demonstração a partir de uma percentagem configurável.
- Permite escolher manualmente o produto correspondente, exportar um relatório JSON e enviar apenas atualizações de produtos existentes para o endpoint administrativo protegido.
- O endpoint `admin-catalog` valida a sessão e exige o papel `admin`; a autorização é novamente aplicada por RLS.
- Produtos novos, linhas com erros e moedas diferentes de EUR ficam fora da aprovação automática. Produtos novos precisam de revisão e criação no editor de catálogo.
- O mapeamento SKU-produto desta versão fica no armazenamento local do navegador.
- **Limite importante:** esta versão é um motor local de regras e correspondência, não um modelo generativo/LLM. Não acede a sites privados, APIs de fornecedores, credenciais, compras ou encomendas. Não confirma stock real. A ligação a um modelo de IA e a adaptadores oficiais de fornecedores fica para uma fase posterior, com segredos apenas no servidor e supervisão adequada.


### Monitorização automática do agente — 30-12-2026

- Criada a Edge Function `supplier-agent-worker`, publicada no projeto Supabase NOSKCAJ STORE com autenticação própria por segredo de execução agendada.
- A função verifica o catálogo ativo, deteta stock por confirmar, imagens em falta e preços iguais/inferiores a zero, e regista execuções em `public.supplier_agent_runs`.
- A tabela de histórico tem RLS ativo e não concede acesso a `anon` ou `authenticated`; apenas o serviço de backend pode escrever nela.
- A migração `supabase/migrations/20261230_supplier_agent_24_7_monitor.sql` cria o histórico e ativa as extensões `pg_cron` e `pg_net`.
- O agendamento de 15 em 15 minutos ainda NÃO está ativo: é necessário definir `SUPPLIER_AGENT_CRON_SECRET` nos segredos da Edge Function e guardar o mesmo valor no Supabase Vault; depois executar o SQL indicado em `docs/agente-24-7.md`.
- Esta etapa é monitorização periódica, não um LLM autónomo nem uma ligação a fornecedores. Não altera catálogo, preços, stock, encomendas ou pagamentos.


- A página do agente inclui agora um painel de estado e histórico recente. A função Edge expõe apenas métricas agregadas para leitura pública, sem dados de clientes nem segredos.
- A consulta ao cron confirma que ainda não existe o job `noskcaj-supplier-agent-15m`; a ativação aguarda a criação do segredo privado no Dashboard e no Vault, conforme o guia.


- A versão 3 do worker cria uma fila de revisão em `public.supplier_agent_suggestions`: stock por confirmar, imagem em falta e preço inválido. As sugestões desaparecem da fila aberta quando a próxima análise já não deteta o problema; nenhuma alteração é aplicada ao catálogo.
- Migração da fila: `supabase/migrations/20261230_supplier_agent_review_queue.sql`. A página `agente-fornecedores.html` mostra estas recomendações juntamente com o histórico.


### Simulador de versões de feeds

- O agente permite guardar até 20 snapshots CSV no navegador e comparar versões do mesmo fornecedor/moeda por SKU, nome, custo, disponibilidade, imagem, categoria e variantes.
- Deteta produtos adicionados/removidos no ficheiro e alterações de campos; permite exportar as diferenças em JSON.
- É uma ferramenta manual de demonstração. Não consulta URLs ou APIs, não guarda snapshots na cloud e não publica alterações no catálogo.


### Importação de feeds JSON no agente

A página `agente-fornecedores.html` aceita também ficheiros JSON locais e normaliza formatos genéricos, Shopify-like (com variantes) e WooCommerce-like. O adaptador nunca trata o preço de venda do feed como custo do fornecedor: exige `supplier_cost`, `wholesale_price` ou `cost`. A importação é local e manual; não consulta URLs, não usa credenciais e não publica por si só alterações. Ver `docs/agente-24-7.md`.

### Fila de revisão do agente de fornecedores

As diferenças entre versões de feeds podem ser enviadas para uma fila local no navegador, onde cada item pode ficar pendente, validado para revisão administrativa ou rejeitado. A fila pode ser exportada em JSON e não altera o catálogo, preços, disponibilidade ou encomendas. A validação nesta demonstração não equivale a uma aprovação comercial nem a uma publicação.

## Seleção de produtos populares pelo agente

O agente pode priorizar candidatos de cada fornecedor com base em métricas explícitas presentes no feed: unidades vendidas, contagem de vendas/pedidos, score de popularidade, ranking de bestseller, classificação e volume de avaliações. O limite é configurável (1–100, predefinição 10). Produtos sem métricas ficam excluídos da seleção prioritária; não são estimados números. A ordenação é indicativa, pois métricas de fornecedores diferentes podem não ser comparáveis. Produtos novos ficam em revisão e não são publicados automaticamente.

## Catálogo de candidatos populares

O agente apresenta um catálogo local dos produtos selecionados por métricas de vendas/popularidade presentes nos feeds. A lista inclui imagem, nome, SKU, categoria, variantes, métricas e preço ilustrativo, podendo ser guardada no navegador ou exportada em JSON. Os candidatos ficam explicitamente não publicados; não são inseridos automaticamente na loja nem geram encomendas. A publicação futura requer revisão e aprovação responsável.

### Feeds com vários fornecedores

O agente aceita um CSV com a coluna opcional `supplier` e calcula o top de produtos separadamente para cada fornecedor. SKUs repetidos entre fornecedores são isolados. O botão de exemplo usa métricas fictícias para demonstrar a lógica; os resultados reais dependem dos dados fornecidos por feeds autorizados. Os candidatos continuam locais e não publicados.


## Registo de fontes de fornecedores

A página `fontes-fornecedores.html` mantém um registo local de fornecedores, tipo de feed, URL pública de referência (apenas metadados), região, declaração de autorização, frequência pretendida, métricas disponíveis e data de última importação. Os dados ficam no `localStorage` do navegador e podem ser exportados/importados em JSON. A importação repõe a autorização para `pending` e o estado para `draft`. O sistema não visita URLs, não valida autorização, não guarda credenciais e não liga APIs. O registo é apenas preparação para uma futura integração revista por um adulto responsável.


## Histórico de versões dos feeds

O agente guarda até 20 versões locais dos feeds importados, identificando produtos por fornecedor + SKU. A comparação inclui nome, custo, disponibilidade, imagem, categoria, variantes, unidades vendidas, popularidade, avaliação, número de avaliações e posição de vendas. O histórico pode ser exportado/importado em JSON ou apagado. A importação valida a estrutura e limita o número de versões; não confirma a origem dos dados. Tudo permanece no navegador e não altera o catálogo publicado.


## Deteção de anomalias nos feeds

Ao comparar versões, o agente assinala para revisão variações de custo iguais ou superiores a 20%, passagem de disponibilidade para indisponível/pausado, quedas de pelo menos 50% em unidades vendidas/popularidade/número de avaliações, descida de avaliação de pelo menos um ponto e produtos removidos do feed. Os limiares são heurísticos e não provam erro nem fraude. Os alertas podem ser exportados em JSON. Não alteram catálogo, stock, preços ou encomendas e exigem revisão humana; o sistema não valida a origem dos dados.


### Fila de revisão com prioridades e histórico

A fila local ordena diferenças por prioridade heurística (alta, média e informativa), permite filtrar pendentes/validadas/rejeitadas e registar notas curtas nas decisões. Mantém data, estado e nota de revisão e exporta o histórico em JSON. A revisão não aplica alterações ao catálogo, não confirma dados do fornecedor e não substitui aprovação comercial. Tudo fica apenas no navegador.


### Comparação multi-fornecedor e deduplicação da revisão

A comparação entre snapshots aceita feeds com vários fornecedores, desde que a moeda seja a mesma, e identifica cada alteração com o fornecedor correspondente (além do SKU). A fila de revisão mantém essa atribuição correta e ignora diferenças idênticas que já estejam registadas, evitando duplicações quando a mesma comparação é enviada novamente. O estado vazio da tabela de revisão respeita as nove colunas apresentadas.


### Resumo e pesquisa da fila de revisão

O painel da fila apresenta contadores do histórico total, pendentes, validados para revisão, rejeitados e pendentes de prioridade alta. Inclui pesquisa local por SKU, fornecedor, tipo de alteração, campo, valores, motivo ou nota, combinada com o filtro de estado. Os contadores refletem toda a fila, independentemente do filtro aplicado. Continua a ser um registo local de demonstração e não aplica alterações ao catálogo.


### Histórico de decisões e reabertura de revisões

Cada decisão de validação ou rejeição acrescenta um registo datado ao histórico local do item, incluindo a nota associada. Itens já revistos podem ser reabertos para voltarem ao estado pendente; a decisão anterior não é apagada. A interface indica quantos registos existem e mantém a data da última revisão. A reabertura não altera produtos, preços, stock ou dados na base de dados.


### Painel de desempenho do agente

A página do agente apresenta indicadores locais calculados a partir das versões de feed guardadas: número de versões, produtos e fornecedores na última versão, diferenças e anomalias da última comparação, revisões pendentes e histórico das últimas oito versões. Só conta versões guardadas manualmente; não representa atividade automática, vendas ou desempenho comercial real. Os dados permanecem no navegador.


### Distribuição por fornecedor e exportação de desempenho

O painel de desempenho também apresenta o número de diferenças por fornecedor na última comparação entre versões. Permite exportar um relatório JSON local com contagens de versões, produtos e fornecedores, anomalias, diferenças por fornecedor e estados da fila de revisão. O relatório é demonstrativo e não contém credenciais nem dados de clientes.


### Filtro temporal do painel de desempenho

O painel permite filtrar o histórico por últimos 7 dias, últimos 30 dias ou todo o histórico. O relatório JSON exportado respeita o período escolhido para as versões e comparações; a fila de revisão mantém os seus totais globais. Versões sem data válida só aparecem na opção de todo o histórico.


### Histórico local de análises do agente

Cada importação CSV/JSON regista uma execução local com data, estado, número de linhas, candidatos selecionados e erros. O histórico mantém até 50 registos, pode ser exportado em JSON ou apagado. Guarda apenas metadados de contagem e mensagens de erro, não o conteúdo integral dos ficheiros. Não representa atividade agendada nem execução 24/7.


### Histórico local de alterações do catálogo

A área de administração apresenta um histórico local das operações principais do catálogo: criação, edição, remoção, importação CSV/JSON, gravação de rascunho, reposição do catálogo publicado e exportação de products.js. O histórico mantém até 100 entradas, pode ser filtrado, exportado em JSON ou apagado. Guarda apenas data, ação e um detalhe curto, sem credenciais ou dados de clientes. Não é auditoria de segurança nem registo central do servidor.


### Gestão local de categorias do catálogo

O editor de catálogo inclui uma área para adicionar, renomear, ordenar e remover categorias. A remoção fica bloqueada enquanto existirem produtos associados; ao renomear, os produtos correspondentes são atualizados no rascunho local. A lista pode ser exportada/importada em JSON, com validação de nomes repetidos, limite de 100 categorias e preservação das categorias ainda usadas por produtos. A configuração fica no navegador (noskcaj-admin-categories-v1), não escreve na tabela Supabase product_categories e não publica alterações automaticamente. Para publicar o catálogo atualizado, continua a ser necessário exportar products.js e aplicar a alteração manualmente.


### Operações em grupo no catálogo

O editor permite selecionar produtos individualmente ou selecionar todos os produtos visíveis após uma pesquisa. Sobre a seleção, é possível aplicar uma categoria ou um estado de disponibilidade em lote. As ações atualizam apenas o rascunho local, pedem confirmação, ficam registadas no histórico local do catálogo e não eliminam produtos nem escrevem no Supabase. A lista de categorias do controlo em lote acompanha as alterações feitas no gestor de categorias.


### Deteção de duplicados e limpeza do catálogo

O editor apresenta um relatório local de possíveis duplicados (ID repetido, mesmo fornecedor + SKU e mesmo fornecedor + nome normalizado) e de produtos com campos incompletos, como descrição, imagem, fornecedor, SKU, custo, portes ou disponibilidade. Os resultados são sugestões, não prova de duplicação: não há eliminação, fusão nem correção automática. O relatório pode ser exportado em JSON e permanece no navegador.


## Validação de imagens, preços e variantes
- O editor aceita apenas caminhos de imagem locais dentro de `assets/` com extensões SVG, PNG, JPG/JPEG ou WebP; antes de guardar um produto ou importar CSV/JSON, tenta carregar cada imagem e rejeita ficheiros que não respondam ou não sejam imagens válidas.
- Os preços de venda têm de ser números finitos entre 0 e 99 999 EUR.
- O nome do produto tem limite de 120 caracteres.
- As variantes são validadas como lista: máximo de 30 opções, 60 caracteres por opção, sem valores vazios nem duplicados (ignorando maiúsculas/minúsculas).
- As importações são verificadas antes de substituir ou atualizar o rascunho. Se alguma validação falhar, o catálogo anterior mantém-se.
- A verificação da imagem confirma que o ficheiro carrega no navegador; não verifica direitos de utilização, qualidade comercial, correspondência do produto ou fiabilidade do fornecedor.


## Aprovação local de produtos (demonstração)
- O editor inclui uma fila de revisão com estados por rever, aprovado localmente e rejeitado, além de filtro e exportação JSON.
- Para aprovar localmente, exige nome, descrição, categoria, imagem com caminho permitido, fornecedor, SKU, custo, portes, disponibilidade indicada como disponível, URL HTTPS do fornecedor, preço dentro dos limites e variantes válidas. A imagem é novamente carregada no momento da aprovação.
- A rejeição exige uma nota; um produto pode ser reaberto para nova revisão. As decisões são registadas no histórico local do editor.
- O estado é guardado apenas no rascunho local do navegador. Não cria publicação, não altera o catálogo público, não sincroniza uma decisão de aprovação com o Supabase e não constitui validação comercial ou legal.
- A aprovação técnica local significa apenas que os campos obrigatórios estão preenchidos. Uma revisão final independente por um adulto responsável continua necessária antes de qualquer utilização comercial.


## Histórico de versões do catálogo
- O editor guarda automaticamente uma versão local quando o rascunho é guardado e o conteúdo mudou; também permite criar uma versão manual.
- Mantém até 30 versões no navegador, com data, número de produtos e ação para restaurar uma cópia para o rascunho.
- O histórico pode ser exportado/importado em JSON. A importação valida formato, datas, produtos, IDs únicos e tamanho máximo do ficheiro; mantém as 30 versões mais recentes.
- Restaurar uma versão não publica o catálogo. Depois da recuperação, a publicação continua a exigir exportar `products.js` e uma alteração manual no repositório.
- As versões são locais ao navegador. Exporta cópias de segurança para outro local; limpar os dados do navegador pode apagar o histórico.


## Histórico detalhado por produto
- O editor mantém um registo local de alterações por produto, com data, ID/nome, operação e valores anteriores/novos de cada campo.
- Regista criação, edição, remoção e importações CSV/JSON; uma importação que substitua produtos também regista remoções de itens que deixaram de existir.
- Permite filtrar por ID e tipo de operação, exportar o histórico em JSON e limpar os registos.
- Limite de 500 entradas, guardadas no navegador. Valores são apresentados como texto; o histórico não altera o catálogo.
- Não identifica utilizadores autenticados, não prova quem fez a alteração e não substitui logs de auditoria no servidor. Para auditoria real seria necessário registo autenticado e protegido no backend.


## Deteção de conflitos no catálogo
- A análise local procura IDs repetidos, SKU duplicado dentro do mesmo fornecedor, nomes repetidos para o mesmo fornecedor e URLs de fornecedor partilhados.
- Verifica preços de venda inválidos, custos/portes inválidos e casos em que o custo mais portes registados igualam ou ultrapassam o preço de venda.
- Deteta variantes vazias/repetidas e produtos marcados como aprovados sem disponibilidade do fornecedor confirmada.
- Mostra gravidade (crítico, elevado ou médio), produtos afetados e detalhe; permite filtrar e exportar JSON.
- A análise é indicativa, não consulta fornecedores, não calcula impostos/comissões nem prova que os dados externos estão corretos. Não altera nem bloqueia automaticamente o catálogo.


## Histórico e alertas de preços
- Regista alterações ao preço de venda, custo do fornecedor e portes quando um produto é editado ou importado por CSV/JSON.
- Mostra valores anteriores/novos e variação percentual, com limite configurável entre 1% e 100% (predefinição 10%).
- Sinaliza variações de 30% ou mais como elevadas; outras variações acima do limiar escolhido são médias.
- Calcula alertas indicativos quando custo do produto mais portes registados igualam ou ultrapassam o preço de venda.
- Permite filtrar por campo, exportar o histórico e apagar os registos; conserva até 1.000 alterações localmente.
- Os alertas não atualizam preços automaticamente e não incluem impostos, comissões, publicidade, taxas ou outros custos não registados. Não representam margem líquida nem aconselhamento de preços.


## Monitorização de disponibilidade dos fornecedores
- A área do agente compara o campo de disponibilidade entre as duas últimas versões de feed guardadas manualmente.
- Resume produtos disponíveis, indisponíveis/pausados, por confirmar e alterações detetadas.
- Identifica produtos novos na versão e produtos que desapareceram do feed.
- Permite filtrar estados e exportar um relatório JSON.
- Os estados são normalizados a partir dos valores do feed, mas a monitorização não consulta fornecedores em tempo real nem confirma stock real.
- O relatório só muda quando uma nova versão é importada e guardada. Não agenda tarefas, não altera o catálogo e não cria encomendas.


## Centro de operações do painel
- Reúne indicadores locais de versões de feeds, revisões pendentes, fontes por validar, produtos sem stock confirmado, aprovações locais e produtos sem dados de fornecedor.
- Apresenta uma lista de pendências prioritárias com ligações diretas às páginas responsáveis.
- Os indicadores são lidos do armazenamento local do navegador e atualizados ao abrir ou carregar em «Atualizar indicadores».
- O painel não consulta fornecedores, não representa dados em tempo real, não altera o catálogo e não substitui autenticação/autorização no servidor.


## Diagnóstico técnico do site
- A página `health-check.html` verifica a resposta HTTP das páginas, scripts, folha de estilos e favicon essenciais.
- Verifica se o catálogo está carregado, se os IDs são únicos e se os campos base dos produtos estão preenchidos.
- Analisa a legibilidade de chaves de armazenamento local usadas pelo editor, agente, fornecedores, favoritos, conta e encomendas de demonstração.
- Indica se o cliente Supabase foi inicializado no navegador, sem afirmar que a ligação, permissões ou políticas estão corretas.
- Apresenta totais de verificações, avisos e falhas e permite exportar um relatório JSON.
- O diagnóstico não executa compras, pagamentos, pedidos a fornecedores, testes de autenticação completos ou verificações comerciais. Não exporta dados pessoais nem credenciais.


## Preparação para lançamento
- A página `preparacao-lancamento.html` reúne os módulos já construídos em modo de demonstração e os requisitos que ainda dependem de terceiros ou de um responsável adulto.
- Separa responsabilidade legal/fiscal, validação de fornecedores e catálogo, pagamentos/encomendas, entrega/pós-venda, segurança/testes e eventual automação.
- Assinala explicitamente que o cron do agente não está ativo e que os feeds são importados manualmente.
- É uma lista informativa: não ativa serviços, não altera dados nem substitui aconselhamento profissional.


## Experiência pública da loja
- As páginas públicas foram revistas para retirar referências a testes, demonstrações e experimentação.
- A montra apresenta os produtos sem preços fictícios nem botões de compra. As fichas identificam imagens ilustrativas e mostram preço/disponibilidade como informação a anunciar ou confirmar.
- O carrinho foi convertido numa lista de seleção: não calcula totais com valores internos nem encaminha encomendas.
- A página de checkout informa que a compra ainda não está disponível e não recolhe moradas, dados pessoais ou dados bancários.
- A área pessoal foi simplificada para encaminhar para a autenticação de conta, sem perfis locais de demonstração.
- Filtros e ordenação por preços não confirmados foram retirados da montra.
- A linguagem pública foi uniformizada nas páginas inicial, loja, produto, carrinho, comparação, conta, autenticação, contactos, envios, ajuda e páginas auxiliares.
- **Limite operacional:** isto melhora a apresentação pública, mas não significa que a loja esteja pronta para vender. O catálogo atual ainda tem imagens ilustrativas e produtos sem fornecedor, SKU, custo, stock e preço comercial confirmados. Pagamentos, encomendas reais, entregas, devoluções e apoio ao cliente continuam por ativar e validar com um adulto responsável.

# Agente NOSKCAJ STORE — monitorização 24/7

## O que esta primeira etapa faz

- Usa Supabase Cron (pg_cron) para chamar uma Edge Function em intervalos regulares, mesmo sem o site aberto.
- A função verifica o catálogo publicado e regista cada execução em public.supplier_agent_runs.
- Gera alertas para produtos ativos com stock por confirmar, imagem em falta ou preço inválido.
- Cria sugestões na tabela `public.supplier_agent_suggestions`; as sugestões são fechadas automaticamente quando o problema deixa de ser detetado.
- Não altera produtos, preços ou stock automaticamente.
- Não acede a contas privadas de fornecedores, não faz encomendas, pagamentos ou contacto com fornecedores.

Isto é um monitor automático agendado, não um modelo de IA generativa. A análise inteligente e a consulta de feeds/APIs de fornecedores só podem ser acrescentadas quando existirem fontes oficiais e autorizadas.

## Painel de monitorização

- A página `agente-fornecedores.html` apresenta a área de preparação do agente; o endpoint de estado GET está reservado a uma sessão autenticada com papel `admin`.
- O endpoint GET valida o JWT do utilizador e confirma o papel através de `current_user_role()` antes de devolver as últimas execuções e sugestões.
- O endpoint POST de monitorização usa `SUPPLIER_AGENT_CRON_SECRET`, comparado em tempo constante; não aceita chamadas sem o segredo correto.
- A função não devolve segredos nem dados pessoais de clientes.
- A página atualiza automaticamente ao abrir e tem um botão para atualizar manualmente.

## Simulador de versões de feeds

- A página do agente permite guardar até 20 versões de catálogos CSV no armazenamento local do navegador.
- Compara versões do mesmo fornecedor e moeda por SKU, nome, custo, disponibilidade, imagem, categoria e variantes; identifica produtos novos ou removidos do ficheiro.
- Permite exportar as diferenças em JSON. Não envia dados para o servidor, não consulta URLs e não publica alterações no catálogo.
- É um simulador manual de snapshots, não uma integração automática de feeds nem uma confirmação de que o fornecedor autorizou os dados.

## Componentes

- Edge Function: supplier-agent-worker (versão 4)
- GET: requer JWT válido e papel `admin`.
- POST: requer segredo de cron com pelo menos 32 caracteres.
- Frequência pretendida: a cada 15 minutos.
- Histórico: `public.supplier_agent_runs` (RLS ativo; apenas `service_role`).
- Fila: `public.supplier_agent_suggestions` (RLS ativo; apenas `service_role`); guarda apenas sugestões, não altera o catálogo.
- Extensões: pg_cron, pg_net e Supabase Vault.

## Estado de ativação — mantido desligado

A monitorização agendada não está ativa. A consulta ao Supabase confirmou que não existe atualmente um job `noskcaj` nem um job que invoque `supplier-agent-worker` em `cron.job`. Não foram criados segredos de cron nem configurada uma execução periódica. Esta funcionalidade permanece preparada/documentada, mas não deve ser ativada nesta fase. Qualquer ativação futura exige revisão e configuração por um adulto responsável, validação de custos/limites e confirmação de que o processo continua estritamente de monitorização, sem operações comerciais.

## Referência técnica futura — não executar nesta fase

A função usa autenticação por segredo próprio. Nunca coloques segredos no GitHub, no site, em mensagens ou em código do navegador.

1. No Supabase Dashboard do projeto NOSKCAJ STORE, abre Edge Functions → Secrets e cria SUPPLIER_AGENT_CRON_SECRET com um segredo aleatório forte (pelo menos 32 caracteres).
2. No SQL Editor, guarda exatamente o mesmo segredo no Vault. Substitui o texto de exemplo pelo valor escolhido, sem o partilhar no chat:

    select vault.create_secret('COLA_AQUI_O_MESMO_SEGREDO', 'supplier_agent_cron_secret');

3. Depois de confirmar que o segredo existe nos dois locais, agenda a função:

    select cron.schedule(
      'noskcaj-supplier-agent-15m',
      '*/15 * * * *',
      $$
      select net.http_post(
        url := 'https://dzdimaeeosqwwzeuljvs.supabase.co/functions/v1/supplier-agent-worker',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || (
            select decrypted_secret from vault.decrypted_secrets
            where name = 'supplier_agent_cron_secret'
          )
        ),
        body := jsonb_build_object('trigger', 'cron')
      );
      $$
    );

Antes de agendar, confirma se já existe um job com este nome:

    select jobid, jobname, schedule, active
    from cron.job
    where jobname = 'noskcaj-supplier-agent-15m';

Para parar:

    select cron.unschedule(jobid)
    from cron.job
    where jobname = 'noskcaj-supplier-agent-15m';

## Limites reais

- “24/7” significa execução periódica em infraestrutura cloud, não uma IA a pensar continuamente. A cada 15 minutos é feita uma verificação curta.
- A disponibilidade depende do estado e limites do projeto Supabase, da rede e das quotas do plano.
- Ainda não existem feeds/API de fornecedores ligados. Sem uma fonte oficial, não é possível saber se o preço ou stock externo mudou.
- O agente não toma decisões comerciais nem executa transações. Qualquer futura alteração de catálogo fica sujeita a validação e aprovação.
- Não foram executados testes finais, conforme pedido; estes ficam para a fase final do site.


## Adaptadores de feeds JSON (importação manual)

A página do agente também aceita ficheiros JSON locais até 2 MB. O adaptador identifica:

- JSON genérico com uma lista em `products`, `items`, `data` ou `results`;
- estrutura Shopify-like, incluindo uma linha por variante;
- estrutura WooCommerce-like, incluindo o estado de stock indicado no feed.

Mapeamento normalizado:
- SKU: `sku` / `variant_sku`;
- nome: `title` / `name`;
- custo: apenas `supplier_cost`, `wholesale_price` ou `cost`;
- imagem: URL/caminho de imagem disponível;
- disponibilidade: `stock_status`, `availability` ou quantidade indicada;
- categoria, descrição e variantes quando existirem.

**Não** interpreta `price` nem `regular_price` como custo de fornecedor. Se o feed não fornecer um custo próprio, a linha fica inválida para evitar confundir preço público com custo de aquisição. O adaptador apenas lê o ficheiro local: não faz pedidos HTTP, não autentica em fornecedores e não sincroniza automaticamente.

## Fila local de revisão de diferenças

- As diferenças calculadas entre duas versões podem ser copiadas para uma fila de revisão no navegador.
- Cada linha pode ficar pendente, validada para revisão administrativa ou rejeitada.
- A fila suporta exportação JSON e limpeza manual; fica limitada ao navegador atual (até 100 registos recentes).
- Marcar uma linha como validada **não** atualiza a tabela de produtos, não altera preços/stock e não executa qualquer operação externa.
- Esta fila é um protótipo local de controlo humano, não um sistema de aprovação multiutilizador nem um registo de auditoria cloud.

## Seleção prioritária dos produtos mais vendidos/populares

- O adaptador JSON extrai métricas explícitas quando o feed as fornece: unidades vendidas, contagem de vendas/pedidos, score de popularidade, ranking de bestseller, classificação e número de avaliações.
- A seleção ordena primeiro por vendas declaradas, depois por score de popularidade, ranking (posição mais baixa é melhor) e, como critério complementar, classificação ponderada pelo número de avaliações.
- O utilizador pode limitar o número de candidatos prioritários por fornecedor (1–100; predefinição 10).
- Produtos sem métricas explícitas ficam identificados como “Sem métricas” e não entram na seleção prioritária. Não são inventadas vendas nem popularidade.
- Só candidatos prioritários com dados válidos podem ser incluídos no fluxo de atualização de produtos existentes. Produtos novos permanecem candidatos pendentes; esta versão não os publica automaticamente.
- Os campos CSV opcionais são `sales_units`, `popularity_score`, `rating`, `review_count` e `bestseller_rank`.
- Os dados devem vir de feeds oficiais autorizados pelo fornecedor. Métricas diferentes entre fornecedores podem não ser comparáveis; a classificação é apenas indicativa e deve ser revista antes de qualquer publicação.

## Catálogo local de candidatos populares

- A página apresenta uma tabela de candidatos selecionados pelo ranking de vendas/popularidade e pelos controlos de qualidade do feed.
- A pré-visualização inclui imagem, nome, SKU, categoria, preço meramente ilustrativo, variantes e métricas fornecidas pelo fornecedor.
- A lista pode ser guardada localmente no navegador (até 50 lotes) ou exportada em JSON.
- Os lotes são marcados como `published: false`; não são enviados para `public.products`, não são visíveis na loja e não iniciam encomendas.
- Antes de uma futura publicação, é necessária validação humana da fonte, direitos de utilização das imagens, descrição, variantes, preço, disponibilidade e adequação do produto.

## Feed único com vários fornecedores

- Um CSV pode incluir a coluna opcional `supplier`; cada linha é agrupada pelo respetivo fornecedor. Se a coluna estiver ausente, é usado o nome configurado no painel.
- O limite configurado (por defeito, 10) aplica-se separadamente a cada fornecedor, e não ao ficheiro inteiro.
- SKUs iguais em fornecedores diferentes são tratados como identificadores separados. O adaptador JSON também lê `supplier`, `supplier_name`, `vendor` e `vendor_name` por produto.
- O botão de exemplo inclui dois fornecedores e métricas fictícias explicitamente demonstrativas. Não representam vendas reais.
- Os candidatos são apresentados juntos, mas cada linha conserva o fornecedor de origem. Guardar/exportar continua a produzir uma lista não publicada.

# NOSKCAJ Store

Loja online em desenvolvimento para Portugal, Brasil e Angola.

## Estado atual
- Interface responsiva com favicon da marca.
- `robots.txt` e `sitemap.xml` para orientar a indexação das páginas públicas.
- Catálogo com 15 produtos de demonstração.
- Pesquisa, filtros por categoria/preço, ordenação e filtros partilháveis por URL.
- Lista de favoritos guardada localmente no dispositivo, sem conta ou servidor, com página dedicada `favoritos.html`.
- Melhorias de experiência: pesquisa tolerante a acentos e espaços, filtros de preço progressivos, validação imediata no editor, estados skeleton reais para imagens e aviso quando um carregamento demora mais do que o esperado.
- Feedback imediato no carrinho e nos favoritos; ordenação e destino com valores predefinidos.
- Carrinho local de demonstração com gestão de quantidades.
- Página `checkout.html` com pré-visualização das etapas futuras, sem recolha de dados ou pagamentos.
- Editor local em `admin-catalogo.html` para pesquisar, agrupar por categoria, pré-visualizar imagens, editar, importar, exportar e restaurar o catálogo publicado. As alterações só chegam ao site após substituir `js/products.js` no GitHub.
- Seletor de destino (Portugal, Brasil e Angola), guardado neste dispositivo; os preços permanecem em euros.

## Utilização do editor de catálogo
1. Abre `admin-catalogo.html`.
2. Edita, adiciona, elimina ou importa produtos.
3. Confirma a miniatura da imagem e guarda o rascunho neste dispositivo ou exporta `products.js`.
4. Usa **Restaurar catálogo publicado** para descartar o rascunho local e recuperar a versão atualmente publicada.
5. Substitui `js/products.js` no GitHub pelo ficheiro exportado.
6. Confirma a loja e as páginas de produto.

O editor não tem autenticação nem publica alterações automaticamente. Não introduzas dados pessoais, palavras-passe ou dados de clientes.

## Antes de vender
- Confirmar fornecedores, qualidade, stock e entregas em cada país.
- Substituir preços e câmbios ilustrativos por preços reais.
- Configurar pagamentos legalmente disponíveis e adequados à empresa/responsável.
- Preparar privacidade, cookies, termos, devoluções, impostos e alfândega.
- Nunca recolher dados de pagamento nesta versão estática.

GitHub Pages: ativar em Settings → Pages → Deploy from a branch → main → /(root).

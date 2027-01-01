# Proteção dos painéis — Cloudflare Pages

## Estado
Esta implementação está preparada numa branch de trabalho. **Não protege ainda o site publicado no GitHub Pages.** Só fica ativa depois de a branch ser publicada num projeto Cloudflare Pages com Functions e de a configuração abaixo estar concluída.

## O que faz
- Interceta no servidor os caminhos administrativos listados em `functions/_middleware.js`.
- Valida o token com o endpoint Auth do projeto Supabase.
- Consulta `current_user_role()` com o token do próprio utilizador.
- Entrega a página apenas quando a função devolve exatamente `admin`.
- Devolve 403 a utilizadores autenticados sem o cargo admin e 503 quando a verificação não pode ser feita.
- Desativa cache das respostas protegidas.

## Configuração obrigatória no Cloudflare Pages
Criar um projeto Pages ligado ao repositório `noskcajpt/noskcaj-store`, usando esta branch para pré-visualização. Configurar a raiz do projeto e a pasta de saída para a raiz do repositório (site estático sem etapa de build). Ativar Pages Functions através da pasta `functions/`.

Adicionar estas variáveis em **Settings → Variables and Secrets**:
- `SUPABASE_URL` = URL do projeto NOSKCAJ STORE.
- `SUPABASE_PUBLISHABLE_KEY` = chave publishable do projeto.

Não adicionar `service_role`, secret key, password ou qualquer credencial privada ao repositório.

## Integração da sessão
O script `js/auth.js` pede ao endpoint same-origin `/__admin/session` que valide a sessão. O middleware confirma o utilizador e o cargo `admin`, e só então define o cookie `HttpOnly; Secure; SameSite=Strict`. O JavaScript não consegue ler o cookie. A saída da conta chama o endpoint DELETE para o limpar. A página administrativa volta a validar a sessão e o cargo no Supabase em cada pedido.

## Antes de considerar concluído
1. Publicar esta branch no Cloudflare Pages, sem desligar o GitHub Pages.
2. Configurar as duas variáveis acima no Cloudflare.
3. Configurar o domínio/URL de produção e os redirects do Supabase Auth.
4. Confirmar que os caminhos administrativos só são servidos pelo domínio Cloudflare protegido. Os links antigos no GitHub Pages devem deixar de ser apresentados como área administrativa e não podem continuar a expor cópias dos painéis.
5. Executar os testes de acesso como admin, cliente, sessão expirada e sem sessão. Os testes ficam para a fase final, conforme o plano do projeto.

**Nota:** enquanto a publicação Cloudflare e a configuração não estiverem concluídas, a proteção não está ativa.

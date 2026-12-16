# Folia dos Ferreira

Site dedicado a preservar a história e as tradições da Folia de Reis da família Ferreira, localizada no distrito de São Joaquim, na cidade de Januária, Minas Gerais. Desde 1952 com muita devoção e tradição.

O site apresenta a linha do tempo dos imperadores da folia, as tabelas (cânticos cerimoniais) e as orações e ladainhas rezadas durante os festejos, e links para as redes sociais da comunidade.

**Acesse o site:** [https://foliadereisdosferreiras.com.br](https://foliadereisdosferreiras.com.br)

---

## Stack tecnológica

| Tecnologia | Descrição |
|---|---|
| [Jekyll](https://jekyllrb.com/) | Gerador de sites estáticos |
| [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/) | Tema Jekyll (remote theme) |
| [GitHub Pages](https://pages.github.com/) | Hospedagem e deploy automático |
| Ruby | Linguagem base do Jekyll |

---

## Pré-requisitos

Você pode executar o projeto de duas formas: **com Docker** (recomendado, sem precisar instalar Ruby) ou **localmente** com Ruby instalado na máquina.

### Opção 1 — Docker (recomendado)

- **Docker** e **Docker Compose** ([instalação](https://docs.docker.com/get-docker/))
- **Git**

### Opção 2 — Ambiente local

- **Ruby 3.2** (mesma versão usada no pipeline de deploy)
- **Bundler** (gerenciador de dependências Ruby)
- **Git**

### Instalação dos pré-requisitos (macOS)

```bash
# Instalar Ruby via Homebrew
brew install ruby

# Instalar o Bundler
gem install bundler
```

### Instalação dos pré-requisitos (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install ruby-full build-essential zlib1g-dev git
gem install bundler
```

---

## Dependências do projeto

As dependências estão definidas no `Gemfile`:

- **github-pages** - Inclui o Jekyll e todas as dependências necessárias para compatibilidade com GitHub Pages (inclui transitivamente o `jekyll-seo-tag` para geração de meta tags SEO e dados estruturados)
- **jekyll-paginate** - Paginação de posts
- **jekyll-sitemap** - Geração automática de sitemap
- **jekyll-gist** - Incorporação de GitHub Gists
- **jekyll-feed** - Geração de feed RSS
- **jemoji** - Suporte a emojis
- **jekyll-include-cache** - Otimização de performance
- **tzinfo-data** - Dados de fuso horário (necessário em Windows e alguns ambientes Linux)
- **wdm** - Monitor de arquivos para live reload (apenas Windows)

---

## Como executar localmente

### Com Docker (recomendado)

```bash
# 1. Clonar o repositório
git clone https://github.com/anthonylgf/folia-dos-ferreira.git
cd folia-dos-ferreira

# 2. Subir o ambiente (a primeira execução fará o build da imagem)
docker compose up

# Para rodar em segundo plano
docker compose up -d

# Para parar
docker compose down
```

O site estará disponível em: **http://localhost:4000/** com live reload habilitado (alterações em arquivos são refletidas automaticamente).

### Com Ruby instalado na máquina

```bash
# 1. Clonar o repositório
git clone https://github.com/anthonylgf/folia-dos-ferreira.git
cd folia-dos-ferreira

# 2. Instalar as dependências
bundle install

# 3. Iniciar o servidor de desenvolvimento
bundle exec jekyll serve
```

O site estará disponível em: **http://localhost:4000/**

### Comandos úteis

| Comando | Descrição |
|---|---|
| `bundle exec jekyll serve` | Inicia o servidor local com watch (auto-rebuild) |
| `bundle exec jekyll serve --incremental` | Rebuild incremental (mais rápido) |
| `bundle exec jekyll build` | Gera os arquivos estáticos em `_site/` |
| `bundle exec jekyll clean` | Remove os arquivos gerados (`_site/`, cache) |

---

## Estrutura do projeto

```
folia-dos-ferreira/
├── _config.yml              # Configuração principal do site
├── _data/
│   ├── navigation.yml       # Estrutura de navegação (menus)
│   └── livreto.yml          # Versão do livreto (data de publicação)
├── _includes/
│   └── head/
│       └── custom.html      # Extensões do HEAD (JSON-LD, meta tags SEO)
├── _pages/
│   ├── 404.md               # Página de erro 404 (caso o usuário acesse um caminho que não existe)
│   ├── contribuir.md        # Como contribuir com o projeto
│   ├── linha-do-tempo.md    # Linha do tempo dos imperadores
│   ├── lista-tabelas.md     # Índice das tabelas cerimoniais
│   ├── tabelas/             # Tabelas (cânticos) e versos utilizados na folia
│   ├── lista-oracoes.md     # Acesso ao roteiro completo de orações e ao livreto
│   ├── oracoes/             # Página do roteiro completo (inclui _includes/oracoes/roteiro.md)
│   └── livreto/             # Livreto A5: folheador (/livreto/) e impressão (/livreto/imprimir/)
├── _includes/
│   ├── oracoes/roteiro.md   # Texto único das orações (usado pelo site e pelo livreto)
│   └── livreto/             # <head> e conteúdo compartilhados pelas páginas do livreto
├── assets/
│   ├── css/livreto.css      # Diagramação A5, folheador e impressão do livreto
│   ├── js/livreto-*.js      # Paginação, folheador animado e imposição para impressão
│   ├── livreto/             # PDF pronto para impressão (A4 dobrado)
│   └── images/              # Imagens e logos do site (inclui a capa do livreto)
├── scripts/
│   └── gera-arte-capa.py    # Gera a arte vetorial da capa do livreto
├── index.html               # Página inicial
├── robots.txt               # Configuração para crawlers (sitemap)
├── CNAME                    # Domínio customizado para GitHub Pages
├── Gemfile                  # Dependências Ruby
```

---

## Orações e livreto

As orações, benditos e ladainhas estão reunidos apenas no roteiro completo, acessível pelo menu lateral e pela página de orações. O roteiro segue a sequência e a estrutura de títulos do livreto, sem páginas individuais de orações.

A Salve Rainha inclui o trecho “e depois deste desterro” e o Oremos. A ladainha e a bênção final preservam as palavras do livreto, inclusive suas grafias tradicionais; os demais ajustes de escrita já existentes foram mantidos.

### Livreto de orações (A5)

O roteiro também é publicado como livreto em formato A5 (148 × 210 mm, metade de uma folha A4):

- **`/livreto/`**: livreto para folhear na tela, com animação de virar página (duas páginas em telas largas, uma página no celular). Pode ser navegado pelas setas do teclado, por clique, arrastando o dedo ou pelos links do sumário.
- **`/livreto/imprimir/`**: versão para impressão em A4 dobrado: as páginas A5 são impostas duas a duas em folhas A4 deitadas, já na ordem de grampear.
- **`assets/livreto/livreto-oracoes-a4-livreto.pdf`**: PDF pronto para imprimir em A4, dobrar e grampear.

A capa e a contracapa usam uma **recriação vetorial do logotipo** (`_includes/livreto/arte-capa.svg`, gerada por `scripts/gera-arte-capa.py`), com as fontes Lobster e Poppins. Por ser vetorial, a arte sai nítida em qualquer tamanho de impressão. Também há exportações prontas: `assets/images/livreto-capa.png` (capa A5 a 300 dpi) e `assets/images/livreto-logo.png` (logo quadrado, usado como imagem de compartilhamento).

O miolo usa a fonte sem serifa **Source Sans 3**, e a capa mantém a EB Garamond no título.

O texto vem de `_includes/oracoes/roteiro.md`, o mesmo arquivo da página do roteiro. Por isso basta editar esse arquivo para atualizar o site e o livreto. A paginação é feita no navegador por `assets/js/livreto-paginacao.js`: títulos ficam junto do texto, estrofes curtas não são partidas, parágrafos são quebrados sempre no fim de uma linha, vinhetas (`---`) não ficam soltas no pé da página, o sumário lista só os títulos principais (sem os subtítulos) e recebe os números de página automaticamente, e o total de páginas é completado até um múltiplo de 4.

Para que um título comece no topo de uma página nova do livreto, coloque `{: .nova-pagina}` na linha logo abaixo dele em `roteiro.md` (como na Ladainha de Nossa Senhora em Latim). A marcação não aparece na página do roteiro, só muda a paginação do livreto.

A contracapa mostra a **versão do livreto**, que é a data de publicação definida em `_data/livreto.yml` (a primeira versão é de 16/12/2026). Ao publicar uma nova versão, atualize essa data.

**Depois de alterar as orações, gere o PDF de novo** com o servidor local rodando (`bundle exec jekyll serve --port 4010`):

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --no-pdf-header-footer --virtual-time-budget=20000 \
  --print-to-pdf=assets/livreto/livreto-oracoes-a4-livreto.pdf "http://localhost:4010/livreto/imprimir/"
```

Para imprimir o PDF A4 em casa, use frente e verso virando pela borda curta, em escala 100%; depois dobre as folhas ao meio e grampeie na dobra.

> Observação: se o `jekyll` falhar com `Invalid US-ASCII character` no tema, rode com `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8`.

---

## SEO e Dados Estruturados

O site possui otimizações para melhorar a descoberta nos mecanismos de busca:

- **`_includes/head/custom.html`** - Adiciona dados estruturados JSON-LD (Schema.org) com informações sobre a organização, o site (WebSite) e redes sociais
- **`robots.txt`** - Arquivo que permite indexação completa e aponta crawlers para o sitemap
- **Meta tags otimizadas** - Descrições e títulos ricos em palavras-chave relevantes (folia de reis, terno de reis, Januária, MG)
- **`jekyll-seo-tag`** - Incluído via `github-pages`, gera automaticamente meta tags Open Graph (og:title, og:description, og:image) para compartilhamento em redes sociais

O Jekyll com `jekyll-sitemap` gera automaticamente o arquivo `sitemap.xml` que facilita a indexação de todas as páginas pelo Google e outros buscadores.

---

## Deploy

O deploy é realizado automaticamente via **GitHub Actions**. Ao fazer push na branch `master`, o workflow `.github/workflows/deploy-site-jekyll.yml` dispara o build com Jekyll e publica o site no **GitHub Pages** em:

**https://foliadereisdosferreiras.com.br**

Nenhuma configuração adicional é necessária.

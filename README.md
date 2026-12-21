# Daniel Mello · Portfólio

Site pessoal com projetos, habilidades e contato.
🔗 https://danielmelloo.github.io/-portfolio/

## Estrutura

```
index.html        início: introdução, sobre, habilidades e contato
projetos.html     todos os projetos, com filtros por área
css/style.css
js/data.js        conteúdo (projetos, contatos, seções); edite aqui para atualizar o site
js/main.js        tema, busca, partículas, habilidades e filtros
js/icones.js      ícones das redes sociais
js/particles.min.js
fonts/            Poppins (woff2, auto-hospedada)
icons/            ícones de tecnologias (devicon)
assets/           imagens
```

## Adicionar um projeto

Inclua um objeto em `PROJETOS`, em `js/data.js`. Ele aparece na página de projetos, nos filtros e na busca.
Projetos com `destaque: true` também aparecem na página inicial.

## Rodar localmente

Os scripts são módulos ES, que não funcionam abrindo o arquivo direto (`file://`). Use um servidor:

```bash
python -m http.server 8000
```

## Atalhos

- `/` ou `Ctrl+K`: abre a busca (digite `.` para listar tudo)
- Setas e `Enter`: navegam pelos resultados

## Créditos

Ícones de tecnologias: [devicon](https://devicon.dev) (MIT). Ícones de redes: [simple-icons](https://simpleicons.org) (CC0).
Partículas: [particles.js de Marc Bruederlin](https://github.com/marcbruederlin/particles.js) (MIT).

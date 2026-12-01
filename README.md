# SaveFood

O SaveFood é um projeto pessoal para quem cuida dos ingredientes de uma cozinha. Ele ajuda a decidir qual lote usar primeiro, acompanhar o que saiu do estoque e descobrir quanto custa preparar uma receita.

## O que dá para fazer

- **Estoque** — Cadastre ingredientes por marca, lote, quantidade, validade e preço de compra. Consulte o saldo disponível, edite lotes e registre perdas.
- **Separação** — Receba sugestões pelo critério *primeiro que vence, primeiro que sai*. Reserve as quantidades, imprima a folha de separação e confirme quanto foi retirado.
- **Histórico** — Consulte entradas, retiradas e perdas. Filtre compras por ingrediente e mês ou encontre uma retirada pelo número do lote.
- **Receitas** — Monte fichas técnicas independentes do estoque. Informe o preço e o tamanho da embalagem, a quantidade usada e o rendimento para calcular o custo total e por porção.

A aplicação funciona sem login. Os dados ficam no navegador de cada visitante, em `localStorage`. Limpar os dados do site também remove os registros salvos naquele navegador.

## Rodar localmente

Com Node.js 26 e npm instalados, execute na raiz do repositório:

```sh
cd frontend
npm ci
npm start
```

Abra [localhost:4200](http://localhost:4200). Na pasta `frontend`, use `npm test -- --watch=false` para executar os testes ou `npm run build` para gerar a versão de produção.

## Sobre o projeto

O SaveFood foi desenvolvido com Angular, TypeScript e Tailwind CSS. Usa Signals para o estado da interface, Angular CDK nos diálogos e Vitest nos testes. A interface se adapta ao celular e oferece temas claro e escuro.

A publicação está configurada para o GitHub Pages via GitHub Actions, a partir da branch `master`. [Configuração de publicação](.github/workflows/pages.yml) · [Organização do frontend](frontend/README.md)

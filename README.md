# SaveFood

Criei o SaveFood para uma pessoa próxima que tem uma confeitaria. Queria facilitar algumas decisões que fazem parte do dia a dia da produção: qual pacote de farinha abrir primeiro, quanto chocolate separar para uma receita e quanto os ingredientes custam por fatia de bolo.

[Experimentar o SaveFood](https://wwilliamsantana.github.io/savefood/estoque)

## Na rotina da confeitaria

- **Estoque** — Quando uma compra chega, registre a marca, o lote, a validade, a quantidade e o preço. Durante a produção, consulte o saldo e registre eventuais perdas.
- **Separação** — Na hora de separar os ingredientes, o SaveFood sugere primeiro o lote que vence antes. Você pode reservar as quantidades, imprimir a folha e confirmar quanto retirou.
- **Histórico** — Consulte as compras de um mês ou procure um lote para conferir suas retiradas. As perdas também ficam registradas.
- **Receitas** — Monte uma ficha técnica mesmo com o estoque vazio. A partir do preço da embalagem, da quantidade usada e do rendimento, veja o custo dos ingredientes para a receita inteira e para cada porção.

A aplicação funciona sem login. Os dados ficam no navegador de cada visitante, em `localStorage`. Limpar os dados do site também remove os registros salvos naquele navegador.

## Rodar localmente

Com Node.js 26 e npm instalados, execute na raiz do repositório:

```sh
npm ci
npm start
```

Abra [localhost:4200](http://localhost:4200). Use `npm test -- --watch=false` para executar os testes ou `npm run build` para gerar a versão de produção.

## Sobre o projeto

O SaveFood foi desenvolvido com Angular, TypeScript e Tailwind CSS. Usa Signals para o estado da interface, Angular CDK nos diálogos e Vitest nos testes. A interface se adapta ao celular e oferece temas claro e escuro.

A publicação está configurada para o GitHub Pages via GitHub Actions, a partir da branch `master`. [Configuração de publicação](.github/workflows/pages.yml) · [Organização do frontend](DESENVOLVIMENTO.md)

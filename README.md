# SaveFood

Criei o SaveFood para uma pessoa próxima que tem uma confeitaria. Queria facilitar algumas decisões que fazem parte do dia a dia da produção: <br>
Qual pacote de farinha abrir primeiro. Quanto chocolate separar para uma receita. Quanto os ingredientes custam por fatia de bolo.

[Teste o SaveFood](https://wwilliamsantana.github.io/savefood/estoque)

## Na rotina da confeitaria

- **Estoque** — Quando uma compra chega, registre a marca, o lote, a validade, a quantidade e o preço. Durante a produção, consulte o saldo e registre eventuais perdas.
- **Separação** — Na hora de separar os ingredientes, o SaveFood sugere primeiro o lote que vence antes. Você pode reservar as quantidades, imprimir a folha e confirmar quanto retirou.
- **Histórico** — Consulte as compras de um mês ou procure um lote para conferir suas retiradas. As perdas também ficam registradas.
- **Receitas** — Monte uma ficha técnica mesmo com o estoque vazio. A partir do preço da embalagem, da quantidade usada e do rendimento, veja o custo dos ingredientes para a receita inteira e para cada porção.

A aplicação funciona sem login. Os dados ficam no navegador de cada visitante, em `localStorage`. Limpar os dados do site também remove os registros salvos naquele navegador.


## Sobre o projeto

O SaveFood foi desenvolvido com Angular, TypeScript e Tailwind CSS. Usa Signals para o estado da interface, Angular CDK nos diálogos e Vitest nos testes. A interface se adapta ao celular e oferece temas claro e escuro.

## Ferramentas

Angular 22<br>
TypeScript<br>
Angular Router<br>
Angular Signals e RxJS<br>
Angular Reactive Forms<br>
Angular CDK<br>
Tailwind CSS e PostCSS<br>
Geist via Fontsource<br>
localStorage<br>
Node.js, npm e Angular CLI<br>
Vitest e jsdom<br>
Prettier<br>
GitHub Actions e GitHub Pages<br>

## Projeto

<img width="1348" height="908" alt="Screenshot 2026-12-01 at 11-04-32 Estoque · SaveFood" src="https://github.com/user-attachments/assets/25f75c29-e335-4833-bfd4-7aa40dddb4dd" />

---

<img width="1348" height="908" alt="Screenshot 2026-12-01 at 11-04-52 Estoque · SaveFood" src="https://github.com/user-attachments/assets/c88696df-7f3f-4225-9e86-52656b64c9f2" />

--- 

<img width="1348" height="908" alt="Screenshot 2026-12-01 at 11-05-06 Receitas · SaveFood" src="https://github.com/user-attachments/assets/4fc69d35-984e-4ef4-b6ab-ad6208bf9970" />

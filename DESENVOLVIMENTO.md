# SaveFood frontend

Aplicação Angular standalone com TypeScript estrito. As telas iniciais são carregadas sob demanda.

## Executar no Windows

Na raiz do repositório:

```powershell
npm.cmd ci
npm.cmd start
```

Abra http://localhost:4200. Use `npm.cmd run build` para compilar e `npm.cmd test -- --watch=false` para rodar os testes uma vez.

## Estrutura

### Espaçamento no TypeScript

- Use uma linha em branco entre os imports de bibliotecas e os imports locais.
- Separe métodos, construtores e getters com uma linha em branco.
- Dentro de um método, separe validação, atualização de estado e retorno quando forem etapas distintas. Mantenha juntas as instruções da mesma etapa.
- Formate os arquivos com o Prettier do projeto. Ele padroniza a indentação e preserva as linhas em branco entre blocos.

### Organização dos arquivos

- `src/app/core/theme.ts` acompanha e guarda a preferência de tema.
- `src/styles.css` conecta os tokens de tema às classes do Tailwind.
- `src/app/shared/ui/` contém botão, estado vazio e skeleton.
- `src/app/features/` reúne os módulos de Estoque, Separação, Receitas e Histórico.

# SaveFood frontend

Aplicação Angular standalone com TypeScript estrito. As telas iniciais são carregadas sob demanda.

## Executar no Windows

Na pasta `frontend`:

```powershell
npm.cmd ci
npm.cmd start
```

Abra http://localhost:4200. Use `npm.cmd run build` para compilar e `npm.cmd test -- --watch=false` para rodar os testes uma vez.

## Estrutura

- `src/app/core/theme.ts` acompanha e guarda a preferência de tema.
- `src/styles.css` conecta os tokens de tema às classes do Tailwind.
- `src/app/shared/ui/` contém botão, estado vazio e skeleton.
- `src/app/features/` contém as páginas iniciais de Estoque, Separação e Histórico.

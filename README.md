# React + Vite

## Supabase schema update

Before using transaction times, apply
`supabase/migrations/20261225183000_add_transaction_time.sql` to your Supabase
project (for example, in the SQL Editor). Existing transactions keep a blank
time; use Edit to set a time for them.

For wallets, apply
`supabase/migrations/20261226190000_add_wallets.sql` after the transaction-time
migration. Existing transactions are assigned to a new Main Money wallet.
Starting balances are managed in Settings; add money already in a wallet there
instead of recording it as income.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

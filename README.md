# Official @wthek Extension – GraphQL Error Formatter for `http-error-kit`

**Seamless Apollo Server & GraphQL Yoga Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this formatter translates `KitHttpError` and `KitGeneralError` instances into standard GraphQL `extensions` with HTTP status codes and RFC 7807 / 9457 Problem Details._

> 💡 What the HEK?! Need a hassle-free way to expose `http-error-kit` errors in GraphQL `extensions`? `@wthek/graphql-error-formatter` has got you covered!

<!-- Package, Size & License -->
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fgraphql-error-formatter?color=brightgreen)](https://www.npmjs.com/package/@wthek/graphql-error-formatter)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fgraphql-error-formatter)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/graphql-error-formatter)](https://bundlejs.com/?q=@wthek/graphql-error-formatter)
[![Dependencies](https://img.shields.io/badge/dependencies-2-brightgreen.svg)](https://www.npmjs.com/package/@wthek/graphql-error-formatter)
[![GitHub license](https://img.shields.io/github/license/Skillnter/wthek-graphql-error-formatter?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/Skillnter/wthek-graphql-error-formatter/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/322badc1b46f4680b6c30ff34ded8991)](https://app.codacy.com/gh/Skillnter/wthek-graphql-error-formatter/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/322badc1b46f4680b6c30ff34ded8991)](https://app.codacy.com/gh/Skillnter/wthek-graphql-error-formatter/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/graphql-error-formatter/)](https://socket.dev/npm/package/@wthek/graphql-error-formatter/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/graphql-error-formatter/badge.svg)](https://snyk.io/test/npm/@wthek/graphql-error-formatter)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-graphql-error-formatter)](https://github.com/Skillnter/wthek-graphql-error-formatter/issues)<!-- CI, Quality & Security -->
---
<!-- Runtimes & Compatibility -->
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![Deno](https://img.shields.io/badge/Deno-000000?logo=deno&logoColor=white)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fgraphql-error-formatter)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-graphql-error-formatter/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The recommended GraphQL error formatter for Apollo Server & GraphQL Yoga.
- **Automatic Code Mapping** – Maps HTTP status codes to standard GraphQL `extensions.code` (`BAD_USER_INPUT`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `TOO_MANY_REQUESTS`, etc.).
- **RFC 7807 / 9457 Ready** – Preserves `kitError` payload and `http.status` in GraphQL `extensions`.
- **`maskUnknownErrors` Option** – Optionally masks non-Kit errors as `INTERNAL_SERVER_ERROR` (`500`).

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/graphql-error-formatter
```

## Usage

### 1. Apollo Server (`formatGraphQLError`)

```typescript
import { ApolloServer } from "@apollo/server";
import { formatGraphQLError } from "@wthek/graphql-error-formatter";

const server = new ApolloServer({
  typeDefs,
  resolvers,
  formatError: (formattedError, error) =>
    formatGraphQLError(formattedError, error, {
      log: true,
      maskUnknownErrors: true,
    }),
});
```

### 2. GraphQL Yoga / Custom Formatting (`toGraphQLErrorExtensions`)

```typescript
import { toGraphQLErrorExtensions } from "@wthek/graphql-error-formatter";

const formatted = toGraphQLErrorExtensions(error, { maskUnknownErrors: true });
```

## Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `log` | `boolean \| ((error: unknown) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives the unwrapped error. |
| `maskUnknownErrors` | `boolean` | `false` | When `true`, masks non-Kit errors as `INTERNAL_SERVER_ERROR` (`500`). |

## AI Agent Integration

```markdown
### GraphQL Error Handling Rule
- Throw `http-error-kit` errors directly inside GraphQL resolvers.
- Wire `formatGraphQLError` from `@wthek/graphql-error-formatter` into Apollo Server's `formatError` option with `{ maskUnknownErrors: true }`.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/graphql-error-formatter` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit

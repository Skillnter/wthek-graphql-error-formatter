# Official @wthek Extension – GraphQL Error Formatter for `http-error-kit`

**Seamless Apollo Server & GraphQL Yoga Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this formatter gives `http-error-kit` errors a GraphQL `code`, their status and their JSON body in `extensions` on Apollo Server and GraphQL Yoga, and masks every other resolver error._

> 💡 What the HEK?! Need a hassle-free way to expose `http-error-kit` errors in GraphQL `extensions`? `@wthek/graphql-error-formatter` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Fgraphql-error-formatter?color=brightgreen)](https://www.npmjs.com/package/@wthek/graphql-error-formatter)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fgraphql-error-formatter)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/graphql-error-formatter)](https://bundlejs.com/?q=@wthek/graphql-error-formatter)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](https://www.npmjs.com/package/@wthek/graphql-error-formatter)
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

- **Official `http-error-kit` Extension** – Error formatting for Apollo Server and GraphQL Yoga.
- **Kit errors reach the client** – With their message, a GraphQL `code` (`NOT_FOUND`, `UNAUTHENTICATED`, ...), `statusCode` and the kit error's JSON body as `kitError` (Problem Details when it's on).
- **Unknown errors masked by default** – Any other resolver error becomes "Internal Server Error" without its message or stack trace. Errors with a 4xx `status` keep it.
- **GraphQL's own errors left alone** – Syntax and validation errors, and `GraphQLError`s you throw yourself, pass through unchanged.
- **Partial data safe** – No `http` extension by default, so one failing field doesn't change the HTTP status of the whole response. Opt in on Yoga with `http: true`.
- **graphql 16 and 17**, Apollo Server 5 and 6, GraphQL Yoga 6. No `graphql` import of its own. ES modules and CommonJS.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Responses](#responses)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/graphql-error-formatter http-error-kit
```

> **Peer dependency:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration.
>
> **Node.js versions:** this package runs on Node.js 18 or later, but your GraphQL server may need more: Apollo Server 5 needs Node.js 20 or later, and GraphQL Yoga 6 needs Node.js 22.15 or later.

## Usage

### 1. Apollo Server (`formatGraphQLError`)

```typescript
import { ApolloServer } from "@apollo/server";
import { formatGraphQLError } from "@wthek/graphql-error-formatter";

const server = new ApolloServer({
  typeDefs,
  resolvers,
  formatError: (formattedError, error) =>
    formatGraphQLError(formattedError, error, { log: true }),
});
```

### 2. GraphQL Yoga (`createYogaMaskError`)

Yoga masks every error that isn't a `GraphQLError` as "Unexpected error.". Pass `createYogaMaskError()` as its `maskError`, so kit errors reach the client:

```typescript
import { createYoga } from "graphql-yoga";
import { createYogaMaskError } from "@wthek/graphql-error-formatter";

const yoga = createYoga({
  schema,
  maskedErrors: { maskError: createYogaMaskError({ log: true }) },
});
```

It also handles kit errors thrown while building the context, such as an `UnauthorizedError` from an auth check.

To let a kit error set the HTTP status and headers of the response (for example 401 with `WWW-Authenticate` from the context factory), pass `{ http: true }`. Leave it off for field errors: one failing field would then set the status of the whole response, partial data included.

### 3. Resolvers

```typescript
import { NotFoundError, UnauthorizedError } from "http-error-kit";

const resolvers = {
  Query: {
    user: async (_parent, { id }, ctx) => {
      if (!ctx.user) throw new UnauthorizedError("Sign in first");
      const user = await ctx.db.users.find(id);
      if (!user) throw new NotFoundError("User not found", { id });
      return user;
    },
  },
};
```

### 4. Other Servers (`toGraphQLErrorExtensions`)

```typescript
import { toGraphQLErrorExtensions } from "@wthek/graphql-error-formatter";

const result = toGraphQLErrorExtensions(error);
// null for GraphQL's own errors, otherwise { message, statusCode, code, extensions }
```

## Options

| Option              | Type                                    | Default | Description                                                                                                                                                                                                                                   |
| :------------------ | :-------------------------------------- | :------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`               | `boolean \| ((error: unknown) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives the error the resolver threw.                                                                                                                                                |
| `maskUnknownErrors` | `boolean`                               | `true`  | Masks resolver errors that aren't kit errors: a 4xx `status` is kept (and its message when marked `expose`), anything else is "Internal Server Error" with `INTERNAL_SERVER_ERROR`. When `false`, they are left as the server formatted them. |
| `http`              | `boolean`                               | `false` | Adds `extensions.http` (status and headers), which Yoga uses for the HTTP response. Apollo reads `extensions.http` before `formatError` runs, so `formatGraphQLError` never adds it.                                                          |

## Responses

```json
{
  "data": { "ok": "fine", "user": null },
  "errors": [
    {
      "message": "User not found",
      "path": ["user"],
      "extensions": {
        "code": "NOT_FOUND",
        "statusCode": 404,
        "kitError": {
          "statusCode": 404,
          "message": "User not found",
          "details": { "id": "42" }
        }
      }
    }
  ]
}
```

With `KitHttpErrorConfig.useProblemDetails()`, `kitError` is the Problem Details body (`type`, `title`, `status`, `detail`, extension members). A masked error has only `code: "INTERNAL_SERVER_ERROR"` and `statusCode: 500`.

Status codes map to these GraphQL codes (`STATUS_TO_GRAPHQL_CODE`): 400 and 422 `BAD_USER_INPUT`, 401 `UNAUTHENTICATED`, 403 `FORBIDDEN`, 404 `NOT_FOUND`, 409 `CONFLICT`, 429 `TOO_MANY_REQUESTS`, 500 `INTERNAL_SERVER_ERROR`, 501 `NOT_IMPLEMENTED`, 503 `SERVICE_UNAVAILABLE`. Other 4xx are `BAD_USER_INPUT`, other 5xx `INTERNAL_SERVER_ERROR`.

## Migrating from 1.x

- **Unknown errors are masked by default** (`maskUnknownErrors` defaults to `true`). 1.x sent Apollo's message, such as a database error's text. Pass `maskUnknownErrors: false` to keep it.
- **No `http` extension by default.** On Apollo it was never used for the status and reached the client as `extensions.http`. On Yoga it set the status of the whole response, so one failing field turned a partial-data response into a 404. Opt in with `http: true`.
- **Yoga:** use `createYogaMaskError()` as `maskedErrors.maskError`. Without it, Yoga answers every kit error with "Unexpected error.".
- **GraphQL's own errors** (validation, `GraphQLError`s you throw) are never masked, also with `maskUnknownErrors`.
- **Errors with a 4xx `status`** keep it under masking, and their message when marked `expose`. 1.x masked them as 500.
- **Apollo Server 6 and graphql 17** are supported: the resolver's error is found through `originalError` or `cause`.
- **Dependencies:** `http-response-status-code` is no longer a dependency of this package. Requires `http-error-kit` 2.x.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### GraphQL Error Handling Rule

- Throw semantic error classes from `http-error-kit` (e.g., `NotFoundError`, `UnauthorizedError`) inside resolvers.
- Apollo Server: set `formatError: (formattedError, error) => formatGraphQLError(formattedError, error)` from `@wthek/graphql-error-formatter`.
- GraphQL Yoga: set `maskedErrors: { maskError: createYogaMaskError() }`.
- Don't enable `http: true` for field errors; it changes the status of the whole response.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/graphql-error-formatter` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/graphql-error-formatter). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/graphql-error-formatter` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit

# Contributing

## Prerequisites

- Node.js 24 or newer
- pnpm 12.31.0

You can enable the package manager used by this repository with Corepack:

```bash
corepack enable
corepack prepare pnpm@12.31.0 --activate
```

## Setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/nationdex/antamscript.git
cd antamscript
pnpm install --frozen-lockfile
```

## Working on AntamScript

Build the project:

```bash
pnpm build
```

Run the test bot in development mode:

```bash
pnpm dev
```

Run type checking:

```bash
pnpm typecheck
```

Run the test suite:

```bash
pnpm test
```

Generate package documentation and metadata:

```bash
pnpm docgen
```

## Pull requests

Before opening a pull request:

- Keep changes focused and consistent with the existing code style.
- Add or update tests for behavior changes.
- Run `pnpm typecheck` and `pnpm test`.

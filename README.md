<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://www.mgm-tp.com/global-content/cd/logos/a12/app-icons/dark/A12-Dark.svg" />
  <img src="https://www.mgm-tp.com/global-content/cd/logos/a12/app-icons/light/A12-Light.svg" height="200" alt="A12 logo" />
</picture>

# Expression

Containing the A12 Expression library, interpretation engine, and interactive showcase applications for building modern web applications with A12 expressions.

Refer to https://geta12.com/#/docs to get started with A12 development

---

## License

Parts of the A12 platform are made available under a **dual license**.
Please check the [LICENSE](./LICENSE) file for details.

---

## Getting Started

### How to Use It

#### Import & Install

To use the Expression in your project:

```sh
npm install @com.mgmtp.a12.expression/expression-core
```

---

### How to Build and Run

#### Prerequisites

The following tools are required in order to build this repository:

| Tool                          | Version |
| ----------------------------- | ------: |
| [JDK](https://openjdk.org/)   | `21/25` |
| [Gradle](https://gradle.org/) |   `9.x` |
| [Node](https://nodejs.org/)   |  `22.x` |
| [pnpm](https://pnpm.io/)      |  `11.x` |

This repository ships no Gradle wrapper, so a Gradle `9.x` installation on your `PATH` is
required to build the Java artifacts.

#### How to Build

Install all dependencies and link local packages:

```sh
pnpm install
```

Build all packages, TypeScript and Java:

```sh
pnpm compile
```

#### How to Test

Run unit tests in all packages, TypeScript and Java:

```sh
pnpm test
```

#### How to Run

Start the development environment:

```sh
pnpm start
```

This will start the dev server and TypeScript compilers in watch mode. This is the recommended way to start developing instead of starting individual packages.

#### How to Access It

Once running, open your browser and navigate to:

- **Showcase**: <http://localhost:16000>
- **Documentation**: Open `documentation/build/index.html` after building

#### How to Clean and Format

Remove all build artifacts:

```sh
pnpm clean
```

Run linting:

```sh
pnpm lint
```

Fix linting issues:

```sh
pnpm format
```

---

### Documentation

- Full technical documentation is available at [GetA12.com](https://GetA12.com).
- The website also provides access to the **A12 Discourse Community Forum**.

---

**The mgm A12 Team**

[mgm technology partners GmbH](https://www.mgm-tp.com) • [Imprint](https://www.mgm-tp.com/imprint.html)

# The Yuzuha project

Yuzuha is an independent library for building Fluxer bots in JavaScript and
TypeScript. It uses the Fluxer.js client and adds commands, context, services,
persistence, and testing tools. It is licensed under Apache 2.0.

## How the documentation is organized

- **Yuzuha:** installation, native commands, resources, music, testing, and tooling.
- **Functions:** the optional scripting language, events, and reference pages for individual builtins.
- **Project:** architecture, contributing, repository organization, coverage, versioning, and validation evidence.

## What compatibility means

Re-exporting the full SDK does not mean every method has a `$...` function.
The [compatibility matrix](PARITY.md) distinguishes native access, script wrappers,
and known limitations. The seven public entry points are part of the contract;
deep imports into internal modules do not carry the same guarantee.

## How to contribute

Set up the library with the [repository guide](REPOSITORY.md) and follow the
[contribution guide](../../CONTRIBUTING.md) when changing code.
The [architecture guide](ARCHITECTURE.md) describes the layers and execution flow.
The [plan](PLAN.md) records decisions and acceptance criteria.

## How to evaluate a release

See [validation](VALIDATION.md) for the checks run and their limitations.
[Benchmarks](BENCHMARKS.md) describes the machine, runtime, workloads, and
baselines used. Tests with mocks do not verify live integration.

The [changelog](CHANGELOG.md) records the project history, and the
[versioning policy](VERSIONING.md) defines plain SemVer for the library.
Preparing a version locally does not publish the package, a tag, or a release.

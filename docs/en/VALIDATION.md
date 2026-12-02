# Local validation

## Preparing 0.1.9 (29/10/2026)

Linux x64, Node **26.11.1**, npm **12.2.1**. The manifest and lockfile agree on
**0.1.9**; SDK **3.3.0** and schema **2** are unchanged.

| Check | Result |
|---|---|
| `npm run docs:generate` | PASS: catalog, reference, and autocomplete updated to **322 functions** |
| `npm run check` | PASS: **626 tests**, types, architecture across **189 modules**, build, editor, and links in **40 Markdown files** |
| `npm run smoke:package` | PASS: tarball installed; imports without Canvas; real Canvas without Sharp; real Sharp without Canvas; JS/TS consumers, CLI, editor, and 14 template pairs |
| `npm run examples:canvas` | PASS: nine offline PNGs in JS, TS, and function mode for profiles, welcomes, and rankings; visual inspection showed no clipping |
| Network and gateway | PASS: HTTP asset requests validated with mock fetch; no login or real actions on Fluxer |

The smoke test also decodes the image created with the installed tarball and
checks for the `CANVAS_DEPENDENCY` error when the peer is missing.

## Preparing 0.1.8 (28/10/2026)

Linux x64, Node **26.11.1**, npm **12.2.1**. The library, CLI, and bundled
extension agree on **0.1.8**; SDK **3.3.0**, schema **2**, and seven entry points.

| Check | Result |
|---|---|
| `npm run check` | PASS: **613 tests**, types, architecture across **181 modules**, build, editor, **310 functions**, and links in **39 Markdown files** |
| `npm run smoke:package` | PASS: tarball installed, JS/TS consumers, SDK export parity, CLI 0.1.8, editor catalog, 14 template/language pairs, and function mode |
| Commit history | PASS: typecheck and build verified independently at each of 17 intermediate snapshots before release metadata was added |
| Migration | New custom resource methods, expression authorization, and HTTP restrictions documented in [VERSIONING.md](VERSIONING.md) |

This section records prepublication validation. Tests used mocks and temporary
stores, with no login or real actions on Fluxer. Cooldown measurements are local
and do not establish a general speedup; see [Benchmarks](BENCHMARKS.md). The
earlier review on Node 22/26 is retained below with its original versions and facts.

## Local review after 0.1.7 (28/10/2026)

Linux x64, npm **12.2.1**, Node **26.11.1** and **22.22.3**. The package remains
at 0.1.7, with the SDK pinned to 3.3.0 and the state schema unchanged.

| Check | Result |
|---|---|
| `npm ci` | PASS: dependencies installed from the lockfile; audit reported no vulnerabilities |
| `npm run check` on Node 26 and Node 22 | PASS on both: **613 tests**, types, architecture across **181 modules**, build, editor, **310 functions**, and local links |
| `npm run smoke:package` on Node 26 and Node 22 | PASS on both: package installed, JS/TS consumers, SDK, CLI, editor, 14 templates, and function mode |
| Resource parity | PASS: paginated pins/reactions, advanced filters, and individual thread member lookups preserve metadata; tests use simulated SDK and REST |
| Authorization | PASS: all expression mutations require author and bot authorization in the context's server; emoji downloads are denied before any HTTP request if permission is missing |
| Runtime and persistence | PASS: protected errors propagate through JSON and `$try`, updates validate output before persistence, and monotonic deadlines and wait intervals avoid double credit |
| HTTP and attachments | PASS: IPv6 and special-use networks, redirects, copying reused buffers, pending cancellation, stable metadata, and reader cleanup |
| Cooldowns | PASS: expiry, capacity, renewal, and deduplication; comparative results and measurement limits in [BENCHMARKS.md](BENCHMARKS.md) |

Tests used mocks, synthetic sources, and temporary stores, with no login or real
bot actions. Preconnection DNS validation does not prevent DNS rebinding; see
[HTTP](HTTP.md) for the contract and restrictions.
These changes do not publish a package, release, tag, or bot.

## Final preparation for 0.1.7 — 24/10/2026

The library and CLI are at the repository root and were installed using `npm ci`
and `package-lock.json`. Verified on Linux x64, Node **26.11.1** and **22.22.3**,
and npm **12.2.1**.

| Check | Result |
|---|---|
| `npm run check` on Node 26 and Node 22 | PASS on both: **542 tests**, types, architecture across **174 modules**, build, editor, **306 functions**, and links in **38 Markdown files** |
| `npm run smoke:package` on Node 26 and Node 22 | PASS on both: tarball installed, seven entry points, SDK parity, JS/TS consumers and scaffolds, CLI, regex, and images with/without Sharp |
| Gateway | PASS: six regression tests without login, covering Error/ShardError, paired emissions, rejecting hooks, external listeners, reentrant shutdown, and cleanup after late login |
| Script streaming | PASS: a source whose `cancel()` never completes does not stop guards from propagating or the context from being restored |
| Parser | PASS: AST, escapes, offsets, and errors preserved across **20.000 deterministic cases**; nine alternating before/after samples in [BENCHMARKS.md](BENCHMARKS.md) |
| Distribution | PASS: regex/image workers, types, source files, and guides included; apps, workspaces, web dependencies, and site-only metadata excluded |

Long inputs improved in the parser microbenchmark; short, dense cases were
comparable, and the measurement does not demonstrate faster end-to-end dispatch.
The previous site is retained on the local branch `archive/site-0.1.7-20261024`.
This preparation did not create a tag, push changes, publish to npm, or create a
remote release. Tests used mocks, temporary stores, and synthetic images with
no connection to Fluxer.

## Gaps addressed in 0.1.7 — 23/10/2026 record

Verified on **23/10/2026** on Linux x64, Node **26.11.1**, npm **12.2.1**, and
Bun **1.4.2**. This round builds on the initial 0.1.7 preparation described below.

| Check | Result |
|---|---|
| `npm run check` | PASS: **532 library tests**, **68 docs tests**, types, architecture across **174 modules**, build, editor, and catalog |
| Previous web reference | PASS: **556 pages**, **306 functions**; 18 additions in v0.1.7 with the version shown on the page and in the dropdown |
| Language | PASS: loops, stable comparator, BigInt decimals, and regex with deadline, worker, and cancellation |
| Queries | PASS: memory/JSON/SQLite, prefix, cursor, Unicode ordering, TTL, snapshots, rollback, and SQLite index use |
| Tasks | PASS: priorities, shared cap across connections and **independent Node processes**, and lease recovery |
| Streams | PASS: incremental HTTP in scripts, split UTF-8, backpressure, protected errors, limits, and cancellation; bounded attachment input |
| Images | PASS: real synthetic images, resizing/rotation/grayscale, limits, and cancellable processes |
| Node 22.22.3 | PASS: **35 targeted tests** for new features using the Node 22 binary directly, including image/regex child processes and scheduler processes |
| SDK | PASS: native shard configuration and injected client without login; exports checked for missing components |
| `npm run smoke:package` | PASS: installed CLI, regex, JS/TS, SDK, scaffolds, and image module with and without Sharp |
| `npm pack --workspace yuzuha --dry-run` | PASS: **0.1.7**, **960 files**, regex/image workers included and apps excluded |
| Updated interface | PASS: httpStream shows its version in the body and menu; usage without a box; 220 ms height animation when opening and closing, with no URL change |

The SQLite index is derived and rebuilt on the first query after a write;
writes still serialize the entire state. Streamed attachments are buffered
before the upload required by the SDK. Interactive components and application
commands still lack a verified equivalent contract.
[Function gaps](functions/FUNCTION-GAPS.md) and [Integrations](INTEGRATIONS.md)
record these limitations. No publication or real bot actions took place.

## Monorepo and web documentation — earlier round

Verified locally on **23/10/2026** on Linux x64, Node **26.11.1**, npm **12.2.1**,
and Bun **1.4.2**. The package remains at 0.1.7; the apps are private.

| Check | Result |
|---|---|
| `bun install --frozen-lockfile` | PASS: single lockfile and isolated dependencies, no changes |
| `npm run check` | PASS: **497 library tests**, **46 docs tests**, types, architecture, build, editor, and catalog |
| Docs from the previous generator | PASS: **518 pages**, Yuzuha/Functions/Project sections, **288 individual references** in **20 categories**, build and link validation |
| Examples | PASS: native tutorials, concurrent counter, and scripts with expected results in fixtures; moderation/network examples compiled without taking actions |
| `npm run smoke:package` | PASS: JS/TS consumers, SDK, CLI, editor, music using mocks, and scaffolds installed from the tarball |
| Landing page Worker | PASS: React build and `wrangler deploy --dry-run`, static assets, and no bindings |
| Interface | PASS: keyboard navigation, copying, and switchable examples; landing page inspected between 320 and 1280 px; docs in light and dark themes |
| Accent color | PASS: `#EACB1A`; dark text on yellow at **9,30:1**, light links in the dark variant at **6,79:1** |

This record covers the previous layout with a landing page and web documentation.
The site and interface reports are retained on the local branch
`archive/site-0.1.7-20261024`. The library moved back to the root with Markdown
guides; the interface measurements above are historical. The Worker dry run
did not publish the site. No bot logged in, and no package, tag, or release was created.

## 0.1.7 update

Prepared locally on **23/10/2026** on Linux x64, Node **26.11.1**, and npm **12.2.1**.
The distribution ships the changes prepared in 0.1.6 and adds CLI search.

| Check | Result |
|---|---|
| `npm run check` | PASS: types, architecture, **497 tests**, build, editor, 288 functions, and links |
| Function search | PASS: name, alias, description, case, `$`, spaces, category, JSON, catalog, plugins, invalid inputs, and empty results |
| `npm run smoke:package` | PASS: search in the CLI installed from the tarball, JS/TS consumers, SDK, music using mocks, and offline scaffolds |
| `npm pack --dry-run` | PASS: version 0.1.7, CLI, music, plugin source, extension, and documentation included |

Tests did not log in or take real actions on Fluxer. The audio integrations
and performance comparisons described for 0.1.6 below are historical evidence
and were not repeated for this release. No package, tag, or release was published.

## 0.1.6 update

Prepared locally on **22/10/2026** on Linux x64, Node **26.11.1**, npm **12.2.1**,
and `@fluxerjs/core` **3.3.0**. The performance baseline is commit `556e76d`
(0.1.5), rebuilt in a temporary directory for the additional suite.

| Check | Result |
|---|---|
| `npm run check` | PASS: types, architecture across 164 modules, **494 tests**, build, editor, catalog, and links |
| `npm run smoke:package` | PASS: isolated installation, JS/TS consumers, CLI, SDK, and scaffolds |
| Runtime compatibility | PASS: full `npm run check` and `npm run smoke:package` on Node **22.22.3** and **26.11.1**, with 494 tests per runtime |
| Dispatch and runtime | PASS: changed prefixes, queued TTL, bounded deduplication, editable AST, ordering, limits, and guards |
| Structural comparison | PASS: 20000 tokenization inputs and 10000 ASTs/diagnostics equivalent to 0.1.5; another 10000 flag cases and 10000 arguments against the first 0.1.6 implementation, generated deterministically |
| Moderation | PASS: author, bot, hierarchy, case persistence, and partial failure in the existing suite |
| Music | PASS: isolation, load, editing/pagination, loop, position, bounded controls, stale/duplicate events, and failures before queue commit |
| Recovery | PASS: session resumption without restarting, bounded reconstruction of lost sessions, voice renewal, interrupted transitions, delayed responses, and shutdown during recovery |
| Lavalink v4 | PASS: headers, REST validation, decoding, ready/resume, bounded buffer, TTL/LRU/bytes, shared searches with independent cancellation, and timeout with simulated fetch/socket |
| Fluxer voice | PASS: injected driver, shared join, playback, volume, disconnect, late join, cancelled publishing, and reentrant shutdown |
| Audio bridge | PASS: real Lavalink 4.2.2 plugin, Opus/WebM at 48 kHz, official decoder 3.1.0, pause, volume, filters, seek, queue advancement, and server restart on Node 22/26; simulated LiveKit publishing |
| Bridge limits | PASS: authentication, duplicate outputs/capacity, HTTP timeout/cancellation, bounded reconnection, one subscription per node, 16 servers, and resource cleanup |
| Installed package | PASS: sixth entry point `yuzuha/music`, bridge/stream types, plugin source, recovery using mocks, and construction without the optional voice dependency |
| Compatibility | PASS: SDK 3.3.0, schema 2, 288 functions, and previous exports preserved |

The [Benchmarks](BENCHMARKS.md) reports record two initial rounds, a rerun of
the refined build, and an additional suite against the 0.1.5 baseline.
In that rerun, sequential native dispatch reached **3,03×**, script dispatch
**1,73×**, and evaluation **1,37×**. Transactions ranged from −7,2% to +4,9%
across the three rounds, with −6,1% in the refined build and no proven overall
gain. Long simple inputs, catalog registration, and targeted reads have
documented workloads; they are not estimates of production latency.

The refined build was also compared with the first local implementation of
0.1.6: pagination of 25/5000 tracks reached **217–224×**, isolated flag parsing
**1,47–1,56×**, and batches of 32 searches with signals **6,09–6,34×**. The
searches shared one simulated request per batch instead of 32. Dispatch with
flags varied from −4,6% to +41,7%, with no demonstrated stable gain. The rerun
with the bridge retained **224×** for the queue page and **6,12×** for the
search batch. Configurations, hashes, and samples are in the four refinement
reports in [BENCHMARKS.md](BENCHMARKS.md).

The main tests used `MockTransport`, `MockMusicBackend`, simulated
drivers/fetch/sockets, and temporary stores. The additional integration ran
a temporary Lavalink 4.2.2 instance with the `yuzuha-audio` plugin, synthetic
WAV audio, and the real SDK decoder. Paused and zero-volume segments had RMS 0;
recovery restored audio output. The [Node 22](../../bridges/lavalink/results/node22.json)
and [Node 26](../../bridges/lavalink/results/node26.json) reports include
measurements, checks, and hashes for the server, plugin, and modules run.

Only LiveKit publishing was simulated: there was no login and no audio in a
real room. The package and plugin were prepared locally without npm
publication, a tag, or a remote release. See [Music](MUSIC.md) for installation
and limits. Evidence from 0.1.5 and earlier is historical.

## 0.1.5 update

Verified on **22/10/2026** on Linux, Node **26.11.1**, npm **12.2.1**, and
`@fluxerjs/core` **3.3.0**. Functional validation uses mocks and isolated
stores, without connecting a bot to Fluxer. Public distribution was checked separately.

| Check | Result |
|---|---|
| `npm run check` | PASS: types, architecture, **411 tests**, build, editor, reference, and links |
| `npm run smoke:package` | PASS: tarball installed, JS/TS consumers, CLI, SDK, and scaffolds |
| Commands | PASS: nested aliases, inferred flags, quotes, negative values, `--`, errors, and help |
| Inheritance | PASS: server, author/bot permissions, checks, middleware, cooldowns, and HTTP policies |
| Registration and reload | PASS: snapshots, cycles/depth, conflicts, rollback, and preservation of manual commands |
| Plugins | PASS: scripts in subcommands use builtins and plugin functions |
| Test fixture | PASS: isolation, messages/errors/results, TTL, cooldowns, scheduler/retry, and shutdown |
| Scaffold | PASS: npm dependency by default; local JS/TS and function mode pass installation, tests, and check |
| TypeScript consumer | PASS: inferred flags and arguments, helper types, and public imports |
| Catalog | PASS: 288 functions; command JSON shares usage and metadata with help |
| Local matrix | PASS: `check` and `smoke:package` on Node **22.23.4**, **24.22.1**, and **26.11.1** |
| GitHub Actions | PASS: Node 22, 24, and 26 matrix on the release commit |

The smoke test checked the npm version range in the default scaffold and
installed the examples with `--local` using the package under test. After
publication, default JS/TS scaffolds were also installed via npm and passed
tests, check, and TS typecheck. HTTP tests use simulated fetch, moderation uses
`MockTransport`, and test stores are isolated. The controllable clock does not
affect global timers, network timeouts, or clocks in consumer-supplied schedulers.
No live validation on Fluxer was performed.

### Confirmed publication of 0.1.5

On **22/10/2026**, passkey authentication confirmed publication of
[`yuzuha@0.1.5` on npm](https://www.npmjs.com/package/yuzuha/v/0.1.5), with
`latest` pointing to `0.1.5`. The public tarball is **615092 bytes**, with a
SHA-512 hash matching the validated local artifact:

```text
sha512-Fa34WB61mBBTPIDM1+OiunlA5cfIk/E8+mOwVHMxX8FCu37kKcSjljlRk5Rk2jLgYH64Gef2pOXUWLMeUtzMbw==
```

The [GitHub release](https://github.com/horizzon3507/yuzuha/releases/tag/v0.1.5)
includes the tarball, VSIX, and checksums. Tag `v0.1.5` points to
`b1da0d32c77055591be6240ad0dc8b321aa08819`. The
[remote tests for that commit](https://github.com/horizzon3507/yuzuha/actions/runs/39795420825)
and for the tag passed on all three Node versions.

The exact version was installed from the registry in a temporary directory to
check the CLI, five entry points, 288 functions, SDK export parity, and
execution of a subcommand with a typed flag using mocks. JS and TS scaffolds
generated without `--local` installed `yuzuha@0.1.5` via npm and passed
`npm test`, `check`, and TS typecheck. The local receipt is in
`artifacts/release-0.1.5-public-receipt.json`.

The following sections retain the historical 0.1.4 record, including its
measurements and earlier publication. These results are not measurements of 0.1.5.

## Earlier record: 0.1.4

Evidence for version **0.1.4**, collected on **22/10/2026** without logging in
or taking actions on the real Fluxer service. Environment: Linux, Node
**26.11.1**, npm **12.2.1**, and `@fluxerjs/core` **3.3.0**, pinned in the lockfile.

## Checks

| Check | Result |
|---|---|
| `npm run check` | PASS: types, architecture, tests, build, editor, reference, and documentation |
| Behavior tests | PASS: **386 tests**, no failures, cancellations, or skips |
| Interlayer dependencies | PASS: **147 modules**; domain, ports, services, and functions isolated |
| Reference and documentation | PASS: **288 functions**, 28 Markdown files, and local links |
| Manifest, lockfile, and changelog | PASS: version `0.1.4`, Hory heading `v0.1.4` |
| `npm run smoke:package` | PASS: tarball installed in an external consumer and JS/TS scaffolds |
| TypeScript consumer | PASS: new types for events, cron, HTTP, maintenance, and SDK batches |
| CLI in the installed package | PASS: JSON lint, catalogs, plugins, scenarios, and state maintenance |
| Installed executable | PASS: `npm exec --offline -- yuzuha --version` returns `0.1.4` |
| `npm publish --dry-run --json` | PASS: prepack and contents, no normalization warnings; only authentication was missing |
| `--functions` scaffold | PASS: 4 commands, typecheck, and offline execution of `!eco` |
| SDK export parity | PASS: the same public keys in `yuzuha/sdk` and `@fluxerjs/core` |
| Built CLI | PASS: `--version` returns `0.1.4`; example config validates 6 commands |
| Native and script examples | PASS: reply `Membro banido. Caso #1.`, using simulated transport |
| `npm run package:editor` | PASS: local VSIX 0.1.4 with a catalog of 288 functions |

## 0.1.4 coverage

- 19 new functions, with the catalog and reference generated from the executable
  registry: array set operations, bytes, percentages, exact bases, events, cron,
  multipart, message preloading, and batch emoji creation.
- Author/bot, server, hierarchy, local permissions, protected roles, overwrites,
  and webhook tokens in context resources. Mutating operations pass through
  already authorized IDs; getters and inherited resources remain available.
  The pinned SDK does not expose `managed`; see [PARITY.md](PARITY.md) for the adapter limitation.
- Six events with real SDK payloads, immutable contexts, partial messages,
  and identity and server information preserved even without cached objects.
  If the author is absent, implicit user data and authorization are rejected
  before any member lookup. Guards and partial failures propagate through `$try`.
- Event tests cover `once`, bot filtering, plugin staging and rollback, user text
  without reinterpretation, actual replies, explicit output, errors,
  cancellation, listener removal, and internal/external destroy.
- Cron tests cover syntax, limits, impossible calendars, IANA time zones, DST,
  DOM/DOW, delays, edits, deterministic jitter, and concurrency. Claims,
  heartbeats, recovery, and finalization remain protected. If the next
  occurrence is unreachable, the task ends without rerunning the successful handler.
- Streaming delivers bytes before completion and enforces the timeout with
  no consumer or during reads. Tests cover cumulative and content-length
  limits, cancellation, listeners, redirects, credentials, late bodies, and
  disposal even when Location is invalid or the redirect limit is exceeded.
- Multipart preserves bytes, repeated fields, and the boundary. It rejects
  methods without a body, invalid metadata, oversized payloads, and noncanonical
  base64 before fetch. Policies only tighten host restrictions and limits and
  preserve chained signals.
- TTL and transactions retain isolation, rollback, and copied return values,
  and reject asynchronous callbacks. Sparse arrays and non-JSON values are
  rejected before persistence or restoration in memory, JSON, and SQLite.
- Statistics, cursor-based cleanup, versioned backups, simulated and applied
  restores, merges, conflicts, and claims. Read-only SQLite does not initialize
  or change the database; tests reopen stores after applying changes.
- CLI lint does not import modules. Plugin catalogs are declarative JSON.
  Scenarios use a versioned schema and run scripts only against mocks, with
  HTTP and the scheduler disabled. JS/TS configs are imported only when the
  corresponding command explicitly requires trusted code.
- The installed consumer exercises new APIs, scenarios/lint, the plugin catalog
  round trip, backup/cleanup/preview, and public types, along with previous
  scaffolds and SDK export parity.

## Regression coverage retained

The suite covers moderation and cases with partial failure, voice, nicknames,
pagination, threads, profiles and counts, TTL at the exact expiry boundary,
concurrent transactions, JSON/SQLite reopening, task history/retry, and
author/guild isolation. It also covers the parser and limits, inert user data,
paths and own properties, UTF-16 diagnostics, and the simulated VS Code
extension host.

The native root entry point still does not export the parser or runtime or
load function mode. Commands with `code` and script events require
`engine: functions()` from `yuzuha/functions`. Reload, shutdown, injected
stores, and the identity of public classes in TS configs and commands remain covered.

## Limits of the evidence

Tests used `MockTransport`, unconnected clients, temporary stores, and
simulated fetch. Neither the remote CI matrix nor a real graphical VS Code
session was run. Exporting the entire SDK is not the same as covering every
method in scripts. This evidence records local prepublication checks; it does
not show that the package is in the registry. Publication requires separate
authorization and verification. No bot connected to Fluxer during validation.

## Performance measurements

The 0.1.3 baselines were rerun from the previous tarball with the same runner,
SDK, and **Node 26.11.1** as 0.1.4. Earlier reports used Node 26.8.2; those
numbers were not used to attribute gains to the library. Processes ran
sequentially, with no concurrent builds, installs, or test suites.
CPU: AMD Ryzen 5 5625U, Linux x64, explicit GC.

Raw local reports:

- `artifacts/benchmark-0.1.3-reference-0.1.4.json` and `artifacts/benchmark-0.1.4.json`.
- `artifacts/benchmark-0.1.3-reference-0.1.4-long.json` and `artifacts/benchmark-0.1.4-long.json`.

The extended series uses 10000 operations per sample, 7 samples, concurrency of
16, 1000 commands, a payload of 4096 characters, and 20 additional memory rounds
for a total of 200000 dispatches in that phase.

| Scenario | 0.1.3 ops/s | 0.1.4 ops/s | Change |
|---|---:|---:|---:|
| Native dispatch | 82510 | 90771 | +10,0% |
| Concurrent native dispatch | 83843 | 85378 | +1,8% |
| Script dispatch | 68609 | 71261 | +3,9% |
| Concurrent script dispatch | 69490 | 74571 | +7,3% |
| Compilation | 549430 | 565770 | +3,0% |
| Evaluation | 32734 | 33129 | +1,2% |
| Concurrent transactions | 141527 | 138773 | -1,9% |
| Large catalog | 86613 | 88190 | +1,8% |
| Larger payload | 576592 | 617030 | +7,0% |

Transactions eliminate redundant copies and adapters, but this workload did
not show a throughput gain. The short default series varied more, with drops
of about 22–25% in two dispatch scenarios; it remains in the raw reports.
These results do not establish a universal improvement or a passing
performance threshold.

The extended series ended with a heap change of **55240 bytes** after GC and
lower RSS, which does not rule out leaks. These exploratory results are
specific to this machine and do not measure real Fluxer latency. See
[Benchmarks](BENCHMARKS.md) for the methodology and options.

## Confirmed npm publication

On **22/10/2026**, `yuzuha@0.1.4` was published to
[npm](https://www.npmjs.com/package/yuzuha/v/0.1.4), with `latest` pointing to
`0.1.4`. After the registry processed the publication, the public version,
tag, and tarball download were verified: **591282 bytes**, with a SHA-512
hash matching the validated local artifact. The local receipt is in `artifacts/publish-0.1.4.json`.

A temporary directory installed `yuzuha@0.1.4` from the public registry and
verified CLI `0.1.4`, five entry points, 288 functions, SDK exports, cron,
backup, and a command reply using simulated transport. No bot connected to Fluxer.

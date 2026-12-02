# Local benchmarks

The runner uses `MockTransport`, `MemoryStore`, and deterministic functions, with no
token, network, or real actions. It measures nine scenarios with the default configuration:

- Native and function mode dispatch, sequential and with configurable concurrency.
- Compilation of a fixed script and evaluation of an already-compiled program.
- Concurrent transactions on two keys, verifying that no increments are lost.
- Dispatch with 1000 commands and evaluation of a 4096-character payload.

After the measurements, it runs five additional rounds of 1000 dispatches and
records heap/RSS between rounds, with explicit GC when available. The
commands do not send messages or accumulate responses in the mock.

## Running

```sh
npm run bench
npm run bench -- --iterations 1000 --samples 7 --concurrency 16 --json
```

To save JSON without npm notices:

```sh
npm run build
node --expose-gc benchmarks/run.mjs --iterations 1000 --samples 7 --concurrency 16 --json > resultado.json
```

The npm package also includes `benchmarks/run.mjs`, usable against the installed
`dist` files. The runner validates results during measurement.

## Reading the results

Each scenario warms up for up to 200 operations before measuring. The report records
samples, median, p95 of the total time per sample, operations per second, and
heap/RSS delta, as well as Node, package version, CPU, platform, and
parameters. With `--expose-gc`, explicit GC runs before and after the series, outside
measured times.

Concurrency means simultaneous tasks on the event loop, not CPU
parallelism. Dispatch includes context, routing, and deduplication. The commands used
do not send replies, and data does not accumulate in the message mock.

The p95 is across samples, not individual latencies. Memory deltas can
be negative and include effects from caches, GC, and the process; they do not prove
the absence of leaks. Scenarios perform different work and do not
represent a direct cost comparison between equivalent commands.

## Comparing against a saved baseline

```sh
node --expose-gc benchmarks/run.mjs --json > baseline.json
node --expose-gc benchmarks/run.mjs --baseline baseline.json --json > atual.json
node --expose-gc benchmarks/run.mjs --baseline baseline.json --max-regression 20
```

The comparator requires matching CPU, platform, architecture, exact Node version, GC
mode, and parameters. Keep the same background load when comparing versions.
New scenarios appear as `new`; shared ones show percentage throughput
change and heap difference. `--max-regression 20` exits with code 1 if
any comparable scenario loses more than 20% operations per second. Without that
flag, the comparison is informational. The p95 remains per-sample.

Reports from 0.1.2 can serve as a baseline for the seven shared scenarios.
New parameters absent from those reports do not block comparison; workloads
that did not exist appear as `new`, with no percentage or threshold applied.

Additional parameters are `--catalog-size` (1–10000), `--payload-size`
(1–99000 characters), and `--soak-rounds` (1–1000). To observe a longer series:

```sh
node --expose-gc benchmarks/run.mjs --iterations 1000 --soak-rounds 200 --json > memoria.json
```

This adds 200000 dispatches and 201 memory points to the report.
Heap growth is not automatically diagnosed as a leak: bounded caches,
JIT, and GC also affect the series. Repeat measurements and keep the original
JSON. There is no mandatory performance threshold in CI, nor any measurement of
Fluxer API/gateway latency.

## REST call counts

`benchmarks/rest-calls.mjs` deterministically and offline measures how many
transport and REST operations are triggered in the main flows:

```sh
npm run build
node benchmarks/rest-calls.mjs
node benchmarks/rest-calls.mjs --rounds 10 --json > rest-calls.json
```

The runner uses `MockTransport.calls` (with separate counters for `reply` and
`send`) and `FluxerTransport` + `MemberCache` over a simulated offline `Client`:

| Scenario | Member lookups | Actions / replies |
|---|---|---|
| Command with 3 author permissions + 3 bot permissions and `requirePermission` | `2` (`author` and `bot` in parallel in `MemberMemo`) | `1` `reply` |
| `ban` command with declarative permissions and `ctx.mod.ban` | `3` (`author` and `bot` reused; `target` refreshed) | `1` `moderate`, `1` `reply` |
| 10 consecutive runs with `memberCache` | `6` cold REST calls on the 1st run; `0` on the next 9 | `10` sends (`54` REST calls saved) |

## Store throughput

`benchmarks/store-throughput.mjs` measures, offline and reproducibly, point writes
(`updateSingle`), point reads (`readVariable`, with a clean fallback to `store.read`
when the backend does not expose `readVariable`), and paginated prefix queries (`queryPrefix`)
on `MemoryStore`, `JsonStore`, and `SQLiteStore`:

```sh
npm run build
node benchmarks/store-throughput.mjs
node benchmarks/store-throughput.mjs --entries 10000 --iterations 100 --json > store-throughput.json
node benchmarks/store-throughput.mjs --entries 100000 --iterations 20
```

Supported options:

- `--entries`: number of variables pre-populated in batches in guild `100` (`100` to `100000`; default `10000`).
- `--iterations`: number of measured operations per scenario after up to 5 warmups (`1` to `10000`; default `100`).
- `--json`: emits a structured report with `entries`, `iterations`, runtime metadata (`node`, `version`),
  per-backend summary (`stores`), and per-scenario results (`opsPerSec`, `totalMs`, `avgUsPerOp`, `fileBytes`).

Each run creates its own temporary directory with `mkdtemp`, closes the stores before
measuring `fileBytes` (allowing the SQLite WAL checkpoint), and removes all temporary
files in `try/finally`. Results reflect synthetic local disk and memory workloads
and do not measure network or Fluxer API latency.

## Cooldowns and deduplication after 0.1.7

`benchmarks/rate-limits.mjs` compares the current build against the frozen implementation
from commit `a227759f726420471ade044a3cf9600a6359a668`. The baseline ships with the
runner; it does not depend on Git at runtime. Samples alternate implementation
order and verify equivalent results. There is no network or bot.

```sh
npm run build
node --expose-gc benchmarks/rate-limits.mjs --samples 15 --normal-iterations 90000 --json > resultado.json
```

The [local report](../../benchmarks/results/rate-limits-comparison.json) records
Node, CPU, parameters, samples, and hashes of the runner and implementations.
In the 28/10/2026 measurement on Node 26.11.1, the medians were:

| Scenario | Operations | Before | After |
|---|---:|---:|---:|
| Deduplication, same tick | 90,000 | 83.919 ms | 90.966 ms |
| New cooldowns, same tick | 90,000 | 65.651 ms | 68.182 ms |
| Active cooldown, same tick | 90,000 | 5.040 ms | 4.217 ms |
| Deduplication, 25,000 active cooldowns | 1,000 | 352.340 ms | 0.630 ms |
| Cooldown lookup, 25,000 active | 1,000 | 332.808 ms | 0.159 ms |

The last two scenarios advance the fake clock by 1 second on each
operation, triggering the cleanup points of the previous implementation. They
demonstrate the removed maintenance cost: messages and active cooldown
lookups no longer scan the map. They do not represent overall dispatch throughput or
Fluxer latency. The same-tick scenarios varied by +8.4%, +3.9%,
and −16.3% in measured time; they do not prove a general improvement.

Expired entries may remain until a new cooldown attempt. The map
remains capped at 100,000 entries; upon reaching the cap, insertion sweeps
expired entries before rejecting a new key.

## Parsing in 0.1.7

`benchmarks/parser.mjs` measures parsing only, with no transport, evaluator, or dispatch.
0.1.7 scans for the next delimiter after 16 characters of plain text; short
spans stay on the character-by-character path. The dense scenario guards that case.

To measure the current build:

```sh
npm run build
node benchmarks/parser.mjs > parser-atual.json
```

To reproduce the comparison with the previous parser, use the same runner for
both implementations. The temporary file is placed next to the parser to
preserve its relative imports and is removed when the shell exits:

```sh
(
  set -eu
  baseline_file=src/scripting/parser-baseline.tmp.ts
  trap 'rm -f "$baseline_file"' EXIT
  git show 98c7f4233fa84889f1e9325b53795533d000363d:src/scripting/parser.ts > "$baseline_file"
  ./node_modules/.bin/tsx benchmarks/parser.mjs \
    --parser-module src/functions/runtime/parser.ts \
    --baseline-module "$baseline_file" > parser-comparacao.json
)
```

The runner compares ASTs and errors across 20,000 deterministic scripts before measuring.
Each implementation receives 2,000 warmup parses before each sample;
there are nine samples of 20,000 parses, alternating implementation order.
The report retains all samples and the SHA-256 of both modules.

The [preserved run](../../benchmarks/results/v0.1.7/parser-comparison.json) uses
Node **26.11.1**, Linux x64, and AMD Ryzen 5 5625U. Times below are medians
in milliseconds per full sample:

| Scenario | Characters | Baseline | 0.1.7 |
|---|---:|---:|---:|
| Plain text | 8,000 | 1,063.084 | 231.883 |
| Interpolated text | 820 | 141.410 | 58.194 |
| Short expression | 22 | 45.428 | 44.917 |
| Dense calls | 260 | 958.666 | 963.572 |

Gains are concentrated in long plain-text spans. The short and
dense scenarios stayed close in this run, which does not show a gain in those cases. These are
local microbenchmarks with TypeScript loaded via tsx, subject to JIT, GC, and
machine load. They do not measure network latency or demonstrate a speedup in
full dispatch. Earlier exploratory runs had no preserved raw report
and are not the source of this table.

## Additional performance workloads in 0.1.6

```sh
npm run bench:performance
node --expose-gc benchmarks/performance.mjs --json > performance.json
node --expose-gc benchmarks/performance.mjs --baseline referencia.json --json
```

This suite measures regular messages, bot messages, and unknown commands that
will be ignored, dispatch with 4096 characters of plain, quoted,
or apostrophe input, registration of 1000 commands, and reading one variable from a
state with 2000 keys. These are the paths changed in 0.1.6. It uses no token,
real HTTP, or audio.

To reproduce a baseline with the same runner and the build of another version:

```sh
node --expose-gc benchmarks/performance.mjs --package-root /caminho/versao-anterior --json > referencia.json
node --expose-gc benchmarks/performance.mjs --baseline referencia.json --json > atual.json
```

The specified directory must contain the trusted package already compiled in `dist`. The
runner imports that native package, just as an application would; it is not a script
evaluator. Use the same runner file across both versions. The default is 10000
operations and nine samples; long dispatch and state reads use one-tenth
of the iterations, and each registration operation installs a full catalog. In that
last scenario, `operationsPerSecond` counts registered commands, including
construction, catalog inspection, and bot shutdown. `unitsPerOperation` and
`iterations` record those differences; p95 remains time per sample.

Additional options are `--state-keys` (1–10000), `--catalog-size`,
`--payload-size`, `--iterations`, and `--samples`. Comparisons require the exact
Node version, same GC mode, same suite, and same parameters/units per scenario.
Old reports from a different Node version must be re-run.

## 0.1.6 vs. 0.1.5 results

Local measurements from 22/10/2026, Node **26.11.1**, Linux x64, explicit GC, and the same
CPU. The baseline was compiled from commit `556e76d` (0.1.5), with SDK 3.3.0.
The main suite uses 10000 operations/sample, nine samples, concurrency 16,
a 1000-command catalog, a 4096-character payload, and 20 memory rounds.

| Scenario | 0.1.5 ops/s | Refined 0.1.6, ops/s | Ratio |
|---|---:|---:|---:|
| Native dispatch | 85058 | 257320 | 3.03× |
| Concurrent native dispatch | 86765 | 251574 | 2.90× |
| Script dispatch | 69638 | 120503 | 1.73× |
| Concurrent script dispatch | 67126 | 139221 | 2.07× |
| Compilation | 513687 | 585644 | 1.14× |
| Evaluation | 31327 | 42950 | 1.37× |
| Concurrent transaction | 130871 | 122902 | 0.94× |
| Large-catalog dispatch | 90543 | 235365 | 2.60× |
| Larger script payload | 643479 | 818820 | 1.27× |

The two runs prior to refinement measured **3.42–3.68×** on native
dispatch, **1.98–2.48×** on scripts, and **1.45–1.54×** on evaluation. The table uses the
re-run of the refined build; all reports remain available.
Transactions ranged from **−7.2%** to **+4.9%**, landing at **−6.1%** on the refined build:
there is no evidence of a general transaction speedup. The runner and metrics are
the same as the baseline; dispatch sends no replies and performs no network I/O.

The additional suite uses the same runner for both versions' builds. Its
numbers were collected on the initial 0.1.6 implementation, before the music
and flags refinement:

| Scenario | 0.1.5 ops/s | Initial 0.1.6, ops/s | Ratio |
|---|---:|---:|---:|
| Ignored regular message | 727224 | 4779755 | 6.57× |
| Ignored unknown command | 565066 | 2262446 | 4.00× |
| Ignored bot message | 1007243 | 10268073 | 10.19× |
| Dispatch with 4096-character plain input | 567 | 106062 | 187.09× |
| Dispatch with 4096 quoted characters | 4946 | 20372 | 4.12× |
| Dispatch with 4096 characters and apostrophe | 460 | 8289 | 18.01× |
| Catalog registration, commands/s | 27768 | 224929 | 8.10× |
| Single-key read in 2000-key state | 348 | 257377 | 740.45× |

The larger ratios are specific to those workloads: tokenizing plain text
without quotes/escapes and reading a value without copying the rest of the state. They do not
represent a speedup for every command, disk persistence, or audio
streaming. The point-read gain applies to in-memory/already-loaded JSON; SQLite
still reads and validates its snapshot.

Raw reports, including all samples, p95, heap/RSS, and configurations:

- [Main suite baseline](../../benchmarks/results/v0.1.6/runtime-0.1.5.json).
- [Main suite, run 1](../../benchmarks/results/v0.1.6/runtime-0.1.6.json).
- [Main suite, run 2](../../benchmarks/results/v0.1.6/runtime-0.1.6-repeat.json).
- [Main suite, refined build](../../benchmarks/results/v0.1.6/runtime-0.1.6-refined.json).
- [Additional workloads baseline](../../benchmarks/results/v0.1.6/performance-0.1.5.json).
- [0.1.6 additional workloads](../../benchmarks/results/v0.1.6/performance-0.1.6.json).

## Music and flags refinement

`npm run bench:refinement` exercises parsing seven typed flags, dispatch with
those flags, 25-track pages in a 5000-track queue, and batches of 32 identical searches
with independent signals. The search backend is a simulated offline fetch
that returns one track after `setImmediate`. Each call receives its own copy.

```sh
npm run build
node --expose-gc benchmarks/refinement.mjs --package-root /caminho/referencia --json > /tmp/refinement-baseline.json
node --expose-gc benchmarks/refinement.mjs --baseline /tmp/refinement-baseline.json --json > /tmp/refinement-current.json
```

This comparison uses the first local implementation of **0.1.6**, prior to the
refinement, as the baseline. The original tarball was preserved locally at
`artifacts/yuzuha-0.1.6-initial.tgz`; it is not a separate npm version. Both sides
use the same runner, Node **26.11.1**, Ryzen 5 5625U, explicit GC, and seven samples.
There are 10000 operations per sample for flags/dispatch, with 2000 warmup operations, and
100 operations per sample for music, with 100 warmup operations. Reports
record module SHA-256 hashes to distinguish the two builds of the same version.

| Scenario | First 0.1.6, ops/s | Refined, run 1 | Refined, run 2 | With audio bridge | Ratio |
|---|---:|---:|---:|---:|---:|
| Flag parsing | 245078 | 361187 | 382458 | 362426 | 1.47–1.56× |
| Dispatch with flags | 65096 | 62084 | 90629 | 92253 | 0.95–1.42× |
| Queue page | 82 | 18369 | 17767 | 18363 | 217–224× |
| Search batch with signals | 553 | 3511 | 3368 | 3387 | 6.09–6.34× |

The baseline paginates with `player.queue.slice(...)`, copying the entire queue;
`queuePage` copies only the 25 requested tracks. The gain depends on the ratio between
queue size and page size and does not accelerate audio transmission. In the search
batch, the count dropped from **32 to 1 simulated request**, or **96.875%
fewer**, while preserving per-call cancellation and copies. This measures client cost
and deduplication, not the latency of a real Lavalink server.

Isolated parsing improved across all three runs. Dispatch with flags ranged from
−4.6% to +41.7%; no stable gain is demonstrated in that end-to-end scenario.
Pilot runs with shorter warmup also varied and remain in local
artifacts; the table numbers use the warmup and hashes recorded above.

- [First 0.1.6 implementation](../../benchmarks/results/v0.1.6/refinement-initial.json).
- [Refinement, run 1](../../benchmarks/results/v0.1.6/refinement-final.json).
- [Refinement, run 2](../../benchmarks/results/v0.1.6/refinement-final-repeat.json).
- [Re-run after the audio bridge](../../benchmarks/results/v0.1.6/refinement-audio.json).

The final run uses the build with `FluxerLavalinkBridge`, keeping the same offline
workloads and one request per search batch. Real audio integration is a
separate functional verification, described in [MUSIC.md](MUSIC.md); these numbers
do not measure audio quality or latency.

## 0.1.4 series

The local 0.1.4 comparison re-runs 0.1.3 from the previous tarball,
using the same runner and the exact same Node version, **26.11.1**. Older
series on Node 26.8.2 remain historical; changing the runtime prevents attributing
their variance to the library.

`artifacts/benchmark-0.1.3-reference-0.1.4-long.json` contains the refreshed baseline;
`artifacts/benchmark-0.1.4-long.json` contains the current version and comparison.
Both use 10000 operations per sample, seven samples, concurrency 16,
1000 commands, a 4096-character payload, and 20 memory rounds. The default 1000-operation
series were also preserved, though their results varied more.
Numbers and limitations are in [VALIDATION.md](VALIDATION.md).

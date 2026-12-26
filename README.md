# stenosis

stenosis copies stdin to stdout at `--rate` bytes per second. The output matches the input.

```sh
cat blood.log | stenosis --rate 64K
```

Blood describes itself as a stupidly fast language. stenosis is written in Blood, and its job is to slow a pipe down.

In medicine, stenosis is a narrowing of a passage. This program narrows a pipe.

## usage

```sh
producer | stenosis --rate 64K | consumer
cat blood.log | stenosis --rate 1M --burst 2M
```

| flag | meaning |
| --- | --- |
| `--rate` / `-r` | bytes per second. `K`, `M`, and `G` are 1024-based |
| `--burst` / `-b` | bytes allowed in a short spike. Defaults to one second of `--rate` |

Payload stays on stdout. Errors go to stderr. If the next program exits, stenosis stops.

## try it

```sh
dd if=/dev/zero bs=1024 count=10 2>/dev/null | stenosis --rate 2K | wc -c
```

`wc` should print `10240`. The first burst is immediate. After that the rest is paced. Three runs here each printed `10240` and took 4.0 seconds.

## build

Needs [Blood](https://blood-lang.org/) 0.0.22 and Clang 16+.

```sh
blood test
blood build stenosis.main -o ./stenosis
```

## exit status

| code | meaning |
| --- | --- |
| 0 | the stream finished |
| 1 | stdin or stdout failed |
| 2 | `--rate` or `--burst` was not a size |

<details>
<summary>contraindications</summary>

Use stenosis when the stream is faster than you want to read it.

Do not use it on a pipe that is already slow. Do not use it on a person. For a production rate limit, use `pv -L`.

Opening this section does not change `--rate`. The bytes still leave on schedule. Please remain still while the remaining bytes are relea

</details>

## website

the promotional page lives in [`docs/`](docs/). GitHub Pages can publish that folder from `main`, or from the workflow in `.github/workflows/pages.yml`.

<!-- written in blood. the stream is slower on purpose. -->

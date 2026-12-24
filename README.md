# stenosis

an abnormal narrowing of a unix pipe.

`cat` a huge file. watch it struggle. this is a toy.

stenosis sits in a pipeline and lets the same bytes through, just slower. nothing is dropped, rewritten, or reordered. the pipe simply gets narrower.

```sh
# too fast to watch
cat huge.log

# now you can actually see it
cat huge.log | stenosis --rate 2K
```

## diagnosis

> stenosis: an abnormal narrowing or constriction of a passage, tube, or opening in the body.

abnormal, because we are slowing things down on purpose. the language is named blood. the tool is named after a blocked vessel. this is the joke. it is also a working filter.

## usage

```sh
producer | stenosis --rate 64K | consumer
cat huge.log | stenosis --rate 1M --burst 2M
```

| flag | meaning |
| --- | --- |
| `--rate` / `-r` | bytes per second. `K`, `M`, and `G` are 1024-based |
| `--burst` / `-b` | how many bytes may pass in a short spike. default is one second of `--rate` |

payload stays on stdout. complaints go to stderr. if the next program exits, stenosis stops.

## about five seconds

```sh
dd if=/dev/zero bs=1024 count=10 | stenosis --rate 2K | wc -c
```

`wc` should print `10240`. the first burst goes out at once, then the rest is paced, so the command should take about four seconds. if it finishes instantly, the vessel is not narrowed. see a doctor. or a plumber.

## build

needs [blood](https://blood-lang.org/) 0.0.22 and clang 16+.

```sh
blood test
blood build stenosis.main -o ./stenosis
```

## warning

early toy. not a medical device. not a substitute for `pv`. not for production arteries.

written in blood, for fun.

# Linux Script Doctor

[Repair a shell script](https://plushieslolll.github.io/linux-script-doctor/) · [Convert Windows and WSL paths](https://plushieslolll.github.io/linux-script-doctor/wsl.html)

If a script copied from Windows fails with `/bin/bash^M: bad interpreter`, inspect it here. The converter strips a leading UTF-8 BOM and changes CRLF pairs to LF. It preserves standalone carriage returns and leaves the original file untouched. It accepts UTF-8 files up to 8 MiB without NUL bytes.

The WSL converter handles lists of absolute drive paths using default /mnt mounts. Select **Quote WSL paths for Bash** to copy each Linux path as a single Bash argument. Windows output stays unquoted. The option is off by default.

## Linux command examples

[Search all 30 Linux tools](https://plushieslolll.github.io/linux-script-doctor/tools.html) by task or output field. Search for `--jsonl` to see the 26 tools that emit one JSON object per line. Each example includes the command and its output.

For example, open [Linux pressure stalls](https://plushieslolll.github.io/linux-script-doctor/tools.html#linux-psi) to compare a human-readable summary with the numeric `stalled_percent` field.

## Run offline

Download the repository and open index.html, wsl.html or tools.html. All three pages use local JavaScript with no external dependencies. Run `node test.cjs` on Node 18+ to check the conversion logic.

## Test Bash quoting

With Bash on your PATH, run `node test-bash.cjs` from the repository root.
The test passes five fixed examples through Bash and checks that each arrives
as one literal argument. It covers spaces, apostrophes, Unicode, variable
references and command substitution. The browser converter runs entirely in
JavaScript and does not require Bash.

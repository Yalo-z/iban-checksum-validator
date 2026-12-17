# Bulk IBAN Checksum Validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Yalo-z/iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Yalo-z/iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

`main.ts` reads candidate IBANs from `/input/<id>.in`, one per line,
and writes `<CC> VALID` or `<CC> INVALID` per line to
`/output/<id>.out` (`XX` when the first two significant characters
are not both letters). It makes a single pass over the input Buffer
with a 256-entry byte-value table (space skips, digits and letters
map to their mod-97 values, everything else is illegal), folds the
checksum incrementally without BigInt or string building — the
first four characters expand to six decimal digits and
10^6 mod 97 = 27, so the rearrangement is one multiply at line
end — and writes answers into a preallocated output buffer.

MIT licensed; see `LICENSE`.

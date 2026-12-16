import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const read = (path: string) => readFileSync(join(__dirname, "..", path))

describe("spell-check dictionary cache", () => {
  it("has a version that matches the dictionary, so browsers replace their saved copy", () => {
    const worker = read("public/workers/spell-check-worker.js").toString("utf8")
    const version = worker.match(/const DICT_CACHE_VERSION = '([^']+)'/)?.[1]
    const dictionary = read("public/dictionaries/km_symspell_dictionary.txt")
    const expected = createHash("sha256").update(dictionary).digest("hex").slice(0, 12)

    expect(
      version,
      `The spelling dictionary changed. Set DICT_CACHE_VERSION to '${expected}' in public/workers/spell-check-worker.js`,
    ).toBe(expected)
  })
})

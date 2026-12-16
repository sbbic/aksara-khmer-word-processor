import { describe, expect, it } from "vitest"
import { hasNonStandardSpelling, parseSpellingRules } from "./khmer-spelling-rules"

const rules = parseSpellingRules(["# comment", "", "កំនត់=កំណត់", "កែលម្អ|កែលំអរ=កែលំអ", "ដដែល=ដដែល"].join("\n"))

describe("hasNonStandardSpelling", () => {
  it("finds non-standard spellings, with or without punctuation around them", () => {
    expect(hasNonStandardSpelling("កំនត់", rules)).toBe(true)
    expect(hasNonStandardSpelling("«កំនត់»។", rules)).toBe(true)
    expect(hasNonStandardSpelling("កែលំអរ", rules)).toBe(true)
  })

  it("leaves standard spellings and unknown words alone", () => {
    expect(hasNonStandardSpelling("កំណត់", rules)).toBe(false)
    expect(hasNonStandardSpelling("ដដែល", rules)).toBe(false)
    expect(hasNonStandardSpelling("កខគឃង", rules)).toBe(false)
    expect(hasNonStandardSpelling("hello", rules)).toBe(false)
  })

  // The spell checker splits these and checks each part. The grammar checker does not
  // mark them, so they must stay with the spell checker or they would get no mark.
  it("does not claim words joined by a hyphen", () => {
    expect(hasNonStandardSpelling("កំនត់-កខគឃង", rules)).toBe(false)
  })

  it("claims nothing before the rules have loaded", () => {
    expect(hasNonStandardSpelling("កំនត់", new Map())).toBe(false)
  })
})

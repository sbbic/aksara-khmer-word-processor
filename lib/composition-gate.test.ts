import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createCompositionGate } from "./composition-gate"

const SETTLE_MS = 250

describe("createCompositionGate", () => {
  let root: EventTarget
  let gate: ReturnType<typeof createCompositionGate>
  const start = () => root.dispatchEvent(new Event("compositionstart"))
  const end = () => root.dispatchEvent(new Event("compositionend"))

  beforeEach(() => {
    vi.useFakeTimers()
    root = new EventTarget()
    gate = createCompositionGate(SETTLE_MS)
    gate.attach(root)
  })
  afterEach(() => vi.useRealTimers())

  it("runs straight away when nothing is being composed", () => {
    const pass = vi.fn()
    gate.run(pass)
    expect(pass).toHaveBeenCalledTimes(1)
  })

  it("never runs during a composition, however long it lasts", () => {
    const pass = vi.fn()
    start()
    gate.run(pass)
    vi.advanceTimersByTime(60_000)
    expect(pass).not.toHaveBeenCalled()

    end()
    vi.advanceTimersByTime(SETTLE_MS)
    expect(pass).toHaveBeenCalledTimes(1)
  })

  it("keeps waiting when the next phrase starts before things settle", () => {
    const pass = vi.fn()
    start()
    gate.run(pass)
    end()
    vi.advanceTimersByTime(SETTLE_MS - 1)
    start()
    vi.advanceTimersByTime(SETTLE_MS * 4)
    expect(pass).not.toHaveBeenCalled()

    end()
    vi.advanceTimersByTime(SETTLE_MS)
    expect(pass).toHaveBeenCalledTimes(1)
  })

  it("waits through the moment after a composition, when the text may still be arriving", () => {
    const pass = vi.fn()
    start()
    end()
    gate.run(pass)
    expect(pass).not.toHaveBeenCalled()
    vi.advanceTimersByTime(SETTLE_MS)
    expect(pass).toHaveBeenCalledTimes(1)
  })

  // Happens when the text node being composed is removed, for example by loading a document
  it.each(["blur", "input"])("recovers on %s when the end event never arrives", (type) => {
    const pass = vi.fn()
    start()
    gate.run(pass)
    root.dispatchEvent(new Event(type))
    vi.advanceTimersByTime(SETTLE_MS)
    expect(pass).toHaveBeenCalledTimes(1)
  })

  it("does not mistake the composition's own input for its end", () => {
    const pass = vi.fn()
    start()
    gate.run(pass)
    root.dispatchEvent(Object.assign(new Event("input"), { isComposing: true }))
    vi.advanceTimersByTime(SETTLE_MS * 4)
    expect(pass).not.toHaveBeenCalled()
  })

  it("runs each waiting pass once", () => {
    const one = vi.fn()
    const two = vi.fn()
    start()
    gate.run(one)
    gate.run(two)
    gate.run(one)
    end()
    vi.advanceTimersByTime(SETTLE_MS)
    expect(one).toHaveBeenCalledTimes(1)
    expect(two).toHaveBeenCalledTimes(1)
  })

  it("drops waiting passes when cleared", () => {
    const pass = vi.fn()
    start()
    gate.run(pass)
    end()
    gate.clear()
    vi.advanceTimersByTime(SETTLE_MS * 4)
    expect(pass).not.toHaveBeenCalled()
  })

  it("does not stay shut when the element goes away mid-composition", () => {
    const pass = vi.fn()
    start()
    gate.run(pass)
    gate.attach(null)
    vi.advanceTimersByTime(SETTLE_MS)
    expect(pass).toHaveBeenCalledTimes(1)

    start() // No longer listening to this element
    gate.run(pass)
    expect(pass).toHaveBeenCalledTimes(2)
  })
})

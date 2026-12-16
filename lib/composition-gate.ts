/**
 * Holds back work that rewrites text while the user is composing.
 *
 * Phone keyboards, input methods and system dictation insert text as a
 * composition that the browser keeps replacing until it is committed. Swapping
 * out the text nodes underneath one makes the browser insert everything composed
 * so far a second time.
 *
 * This follows the DOM's own events rather than Lexical's `isComposing()`, which
 * can stay true in Safari after a composition is cancelled. Waiting on that would
 * hold the work back for good.
 */
export interface CompositionGate {
  /** Follow compositions in this element. Pass null once it goes away. */
  attach(root: EventTarget | null): void
  /**
   * Run `pass` now, or once composing has stopped for `settleMs`. Passing the same
   * function again while it waits does not run it twice.
   */
  run(pass: () => void): void
  /** Forget everything that is waiting. */
  clear(): void
}

export function createCompositionGate(settleMs: number): CompositionGate {
  const waiting = new Set<() => void>()
  let root: EventTarget | null = null
  let composing = false
  let timer: ReturnType<typeof setTimeout> | null = null

  const stopTimer = () => {
    if (timer !== null) clearTimeout(timer)
    timer = null
  }

  const onComposing = () => {
    composing = true
    stopTimer()
  }

  const onEnd = () => {
    composing = false
    stopTimer()
    timer = setTimeout(() => {
      timer = null
      const passes = [...waiting]
      waiting.clear()
      for (const pass of passes) pass()
    }, settleMs)
  }

  // `compositionend` never reaches the root if the text node being composed was
  // removed. Leaving the editor, or typing normally, also means it is over.
  const onMissedEnd = (event: Event) => {
    if (composing && !(event as InputEvent).isComposing) onEnd()
  }

  const listeners: [string, (event: Event) => void][] = [
    ["compositionstart", onComposing],
    ["compositionupdate", onComposing],
    ["compositionend", onEnd],
    ["input", onMissedEnd],
    ["blur", onMissedEnd],
  ]

  return {
    attach(nextRoot) {
      if (nextRoot === root) return
      for (const [type, listener] of listeners) root?.removeEventListener(type, listener)
      root = nextRoot
      for (const [type, listener] of listeners) root?.addEventListener(type, listener)
      // An element that goes away takes its composition with it.
      if (composing) onEnd()
    },
    run(pass) {
      // Some browsers deliver the committed text just after `compositionend`, so wait
      // for things to settle as well.
      if (composing || timer !== null) waiting.add(pass)
      else pass()
    },
    clear() {
      stopTimer()
      waiting.clear()
    },
  }
}

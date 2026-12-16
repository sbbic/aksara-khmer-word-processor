"use client"

import { useEffect, useState } from "react"
import type { LexicalEditor } from "lexical"
import { createCompositionGate, type CompositionGate } from "@/lib/composition-gate"

/** A composition gate that follows the editor's root element. */
export function useCompositionGate(editor: LexicalEditor, settleMs: number): CompositionGate {
  const [gate] = useState(() => createCompositionGate(settleMs))

  useEffect(() => {
    const unregister = editor.registerRootListener((root) => gate.attach(root))
    return () => {
      unregister()
      gate.attach(null)
      gate.clear()
    }
  }, [editor, gate])

  return gate
}

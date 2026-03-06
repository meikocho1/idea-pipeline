import { createContext, useContext, useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { ExtensionToWebviewMessage, WebviewToExtensionMessage } from '../../shared/messages'

interface VsCodeApi {
  postMessage(message: WebviewToExtensionMessage): void
  getState<T>(): T | undefined
  setState<T>(state: T): void
}

declare function acquireVsCodeApi(): VsCodeApi

interface VsCodeContextValue {
  postMessage: (message: WebviewToExtensionMessage) => void
  getState: <T>() => T | undefined
  setState: <T>(state: T) => void
  onMessage: (handler: (message: ExtensionToWebviewMessage) => void) => () => void
}

const VsCodeContext = createContext<VsCodeContextValue | null>(null)

export function VsCodeProvider({ children }: { children: ReactNode }) {
  const vscodeRef = useRef<VsCodeApi>(acquireVsCodeApi())
  const handlersRef = useRef<Set<(message: ExtensionToWebviewMessage) => void>>(new Set())

  useEffect(() => {
    const listener = (event: MessageEvent<ExtensionToWebviewMessage>) => {
      for (const handler of handlersRef.current) {
        handler(event.data)
      }
    }
    window.addEventListener('message', listener)
    return () => window.removeEventListener('message', listener)
  }, [])

  const postMessage = useCallback((message: WebviewToExtensionMessage) => {
    vscodeRef.current.postMessage(message)
  }, [])

  const getState = useCallback(<T,>(): T | undefined => {
    return vscodeRef.current.getState<T>()
  }, [])

  const setState = useCallback(<T,>(state: T): void => {
    vscodeRef.current.setState(state)
  }, [])

  const onMessage = useCallback((handler: (message: ExtensionToWebviewMessage) => void) => {
    handlersRef.current.add(handler)
    return () => {
      handlersRef.current.delete(handler)
    }
  }, [])

  return (
    <VsCodeContext.Provider value={{ postMessage, getState, setState, onMessage }}>
      {children}
    </VsCodeContext.Provider>
  )
}

export function useVsCodeApi(): VsCodeContextValue {
  const context = useContext(VsCodeContext)
  if (!context) {
    throw new Error('useVsCodeApi must be used within VsCodeProvider')
  }
  return context
}

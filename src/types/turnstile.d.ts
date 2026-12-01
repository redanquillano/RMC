export {}

declare global {
  interface TurnstileOptions {
    sitekey: string
    theme?: 'light' | 'dark' | 'auto'
    size?: 'normal' | 'compact' | 'flexible'
    appearance?: 'always' | 'execute' | 'interaction-only'
    callback?: (token: string) => void
    'expired-callback'?: () => void
    'error-callback'?: () => void
  }

  interface TurnstileApi {
    render(container: HTMLElement | string, options: TurnstileOptions): string
    reset(widgetId?: string): void
    remove(widgetId: string): void
  }

  interface Window {
    turnstile?: TurnstileApi
  }
}

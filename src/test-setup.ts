import '@testing-library/jest-dom/vitest'

// jsdom does not implement matchMedia at all; several routes/components (root
// redirect, responsive nav) rely on `window.matchMedia('(min-width: 768px)')`.
// Default to "not matching" (narrow/mobile) unless a test overrides it.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

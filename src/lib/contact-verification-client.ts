declare global {
  interface Window {
    turnstile?: { reset(): void };
  }
}

export function resetContactVerification() {
  // There is one widget per form page. The API may still be loading.
  window.turnstile?.reset();
}

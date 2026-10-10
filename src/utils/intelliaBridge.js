export function reportProgress(payload) {
  if (typeof window === 'undefined' || window.parent === window) return;
  try {
    window.parent.postMessage(
      { source: 'polyquest', version: 1, ...payload },
      'https://intelliasg.com'
    );
  } catch (e) {}
}

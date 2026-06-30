type AuthFailureReason = 'NO_TOKEN' | 'TOKEN_EXPIRED';

type Listener = (reason: AuthFailureReason) => void;

const authFailureListeners = new Set<Listener>();

export function addAuthFailureListener(listener: Listener) {
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
}

export function notifyAuthFailure(reason: AuthFailureReason) {
  authFailureListeners.forEach((listener) => listener(reason));
}



// This file ensures that any imports from this directory are server-side only
// It will throw an error if imported on the client side

if (typeof window !== 'undefined') {
  throw new Error('This module can only be imported on the server side');
}


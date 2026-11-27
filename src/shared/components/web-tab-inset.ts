import { createContext, useContext } from 'react';

import { WebTabBarOffset } from '@/constants/theme';

/** Measured height of the custom web tab bar; screens use it as top padding. */
export const WebTabInsetContext = createContext(WebTabBarOffset);

export function useWebTabInset(): number {
  return useContext(WebTabInsetContext);
}

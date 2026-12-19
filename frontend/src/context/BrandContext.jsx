import { createContext, useContext, useState } from 'react';

const DEFAULT_BRAND = {
  name: import.meta.env.VITE_APP_NAME || 'MYIQ',
  tagline: 'International Cognitive Assessment Platform',
  supportEmail: 'support@myiq-platform.example',
};

const BrandContext = createContext(DEFAULT_BRAND);

export function BrandProvider({ children }) {
  const [brand, setBrand] = useState(DEFAULT_BRAND);

  return (
    <BrandContext.Provider value={{ ...brand, setBrand }}>
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  return useContext(BrandContext);
}

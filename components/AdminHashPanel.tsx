'use client';

import { useEffect } from 'react';

// Mantém o atalho antigo /#adm funcionando: leva para a página do painel.
export default function AdminHashPanel() {
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === '#adm') window.location.replace('/adm/');
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  return null;
}

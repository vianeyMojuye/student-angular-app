import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// Preset maison : on part du preset "Aura" fourni par PrimeNG et on ne
// surcharge que ce qu'on veut personnaliser (definePreset fusionne le
// reste avec les valeurs d'Aura). Ici : la couleur primaire passe à un
// violet, et les coins sont légèrement plus arrondis.
export const MonPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#8b5cf6',
      600: '#7c3aed',
      700: '#6d28d9',
      800: '#5b21b6',
      900: '#4c1d95',
      950: '#2e1065',
      // light-dark(...) : même logique qu'Aura par défaut — teinte plus
      // claire en mode sombre pour rester lisible sur fond foncé.
      color: 'light-dark({primary.500}, {primary.400})',
      contrastColor: 'light-dark(#ffffff, {surface.900})',
      hoverColor: 'light-dark({primary.600}, {primary.300})',
      activeColor: 'light-dark({primary.700}, {primary.200})'
    }
  },
  primitive: {
    borderRadius: {
      none: '0',
      xs:   '2px',
      sm:   '4px',
      md:   '8px',
      lg:   '12px',
      xl:   '16px'
    }
  }
});

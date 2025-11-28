// Hospital Theme Configuration
// Professional medical color palette inspired by modern hospital design

export const hospitalTheme = {
  // Primary Medical Colors
  primary: {
    main: '#2E86C1',        // Medical Blue - trust, reliability
    light: '#5DADE2',       // Light Medical Blue
    dark: '#1B4F72',        // Dark Medical Blue
    contrastText: '#FFFFFF'
  },
  
  // Secondary Colors
  secondary: {
    main: '#28B463',        // Medical Green - health, healing
    light: '#58D68D',       // Light Green
    dark: '#196F3D',        // Dark Green
    contrastText: '#FFFFFF'
  },
  
  // Emergency & Alert Colors
  emergency: {
    main: '#E74C3C',        // Emergency Red
    light: '#F1948A',       // Light Red
    dark: '#922B21',        // Dark Red
    contrastText: '#FFFFFF'
  },
  
  // Warning Colors
  warning: {
    main: '#F39C12',        // Medical Orange/Amber
    light: '#F8C471',       // Light Orange
    dark: '#B7950B',        // Dark Orange
    contrastText: '#FFFFFF'
  },
  
  // Background Colors
  background: {
    default: '#F8F9FA',     // Clean White Background
    paper: '#FFFFFF',       // Pure White for cards
    dark: '#2C3E50',        // Dark Blue-Gray
    light: '#ECF0F1'        // Very Light Gray
  },
  
  // Text Colors
  text: {
    primary: '#2C3E50',     // Dark Blue-Gray
    secondary: '#5D6D7E',   // Medium Gray
    disabled: '#BDC3C7',    // Light Gray
    hint: '#85929E'         // Hint Gray
  },
  
  // Status Colors
  status: {
    critical: '#C0392B',    // Critical Red
    high: '#E67E22',        // High Priority Orange
    medium: '#F4D03F',      // Medium Priority Yellow
    low: '#52C41A',         // Low Priority Green
    stable: '#17A2B8',      // Stable Blue
    improving: '#28A745',   // Improving Green
    declining: '#FD7E14'    // Declining Orange
  },
  
  // Gradient Colors
  gradients: {
    primary: 'linear-gradient(135deg, #2E86C1 0%, #5DADE2 100%)',
    secondary: 'linear-gradient(135deg, #28B463 0%, #58D68D 100%)',
    emergency: 'linear-gradient(135deg, #E74C3C 0%, #F1948A 100%)',
    neutral: 'linear-gradient(135deg, #F8F9FA 0%, #ECF0F1 100%)',
    dark: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)'
  },
  
  // Shadows
  shadows: {
    small: '0 2px 4px rgba(46, 134, 193, 0.1)',
    medium: '0 4px 8px rgba(46, 134, 193, 0.15)',
    large: '0 8px 16px rgba(46, 134, 193, 0.2)',
    xl: '0 12px 24px rgba(46, 134, 193, 0.25)'
  },
  
  // Border Radius
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
    xl: '16px',
    circle: '50%'
  },
  
  // Spacing
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px'
  },
  
  // Typography
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      lineHeight: 1.2
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      lineHeight: 1.3
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4
    },
    body1: {
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: 1.5
    },
    body2: {
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: 1.6
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: 1.4
    }
  },
  
  // Animation Durations
  transitions: {
    fast: '0.15s',
    normal: '0.3s',
    slow: '0.5s',
    verySlow: '0.8s'
  },
  
  // Z-Index Scale
  zIndex: {
    tooltip: 1000,
    modal: 1200,
    snackbar: 1400,
    drawer: 1300,
    appBar: 1100
  }
};

// CSS Custom Properties for global use
export const cssVariables = `
  :root {
    /* Primary Colors */
    --color-primary-main: ${hospitalTheme.primary.main};
    --color-primary-light: ${hospitalTheme.primary.light};
    --color-primary-dark: ${hospitalTheme.primary.dark};
    
    /* Secondary Colors */
    --color-secondary-main: ${hospitalTheme.secondary.main};
    --color-secondary-light: ${hospitalTheme.secondary.light};
    --color-secondary-dark: ${hospitalTheme.secondary.dark};
    
    /* Emergency Colors */
    --color-emergency-main: ${hospitalTheme.emergency.main};
    --color-emergency-light: ${hospitalTheme.emergency.light};
    --color-emergency-dark: ${hospitalTheme.emergency.dark};
    
    /* Background Colors */
    --color-background-default: ${hospitalTheme.background.default};
    --color-background-paper: ${hospitalTheme.background.paper};
    --color-background-dark: ${hospitalTheme.background.dark};
    
    /* Text Colors */
    --color-text-primary: ${hospitalTheme.text.primary};
    --color-text-secondary: ${hospitalTheme.text.secondary};
    
    /* Gradients */
    --gradient-primary: ${hospitalTheme.gradients.primary};
    --gradient-secondary: ${hospitalTheme.gradients.secondary};
    --gradient-emergency: ${hospitalTheme.gradients.emergency};
    
    /* Shadows */
    --shadow-small: ${hospitalTheme.shadows.small};
    --shadow-medium: ${hospitalTheme.shadows.medium};
    --shadow-large: ${hospitalTheme.shadows.large};
    
    /* Border Radius */
    --border-radius-medium: ${hospitalTheme.borderRadius.medium};
    --border-radius-large: ${hospitalTheme.borderRadius.large};
    
    /* Spacing */
    --spacing-sm: ${hospitalTheme.spacing.sm};
    --spacing-md: ${hospitalTheme.spacing.md};
    --spacing-lg: ${hospitalTheme.spacing.lg};
    --spacing-xl: ${hospitalTheme.spacing.xl};
    
    /* Transitions */
    --transition-fast: ${hospitalTheme.transitions.fast};
    --transition-normal: ${hospitalTheme.transitions.normal};
    --transition-slow: ${hospitalTheme.transitions.slow};
  }
`;

export default hospitalTheme;
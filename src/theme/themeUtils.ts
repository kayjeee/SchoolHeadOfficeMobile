// Helper for accessible text colors
export const getAccessibleTextColor = (bgColor: string): string => {
  // Convert hex to RGB
  const hexToRgb = (hex: string) => {
    const bigint = parseInt(hex.slice(1), 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  };

  // Calculate luminance
  const { r, g, b } = hexToRgb(bgColor);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

// Theme application helper
export const applyThemeStyles = (theme: { primaryColor: string, secondaryColor: string }) => {
  return {
    headerStyle: {
      backgroundColor: theme.primaryColor,
    },
    headerTintColor: getAccessibleTextColor(theme.primaryColor),
    tabBarActiveTintColor: theme.primaryColor,
    tabBarInactiveTintColor: theme.secondaryColor,
  };
};
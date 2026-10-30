import React from "react";
import i18next from "i18next";

// Rerender the existing component instance, preserving its state and refs.
export const withLanguage = (Component) => {
  const Localized = React.forwardRef((props, ref) => {
    const [, setLanguage] = React.useState(i18next.language);
    React.useEffect(() => {
      const update = (language) => setLanguage(language);
      i18next.on("languageChanged", update);
      // A language change may happen between render and effect registration.
      update(i18next.language);
      return () => i18next.off("languageChanged", update);
    }, []);
    return React.createElement(Component, { ...props, ref });
  });
  Localized.displayName = `Localized(${Component.displayName || Component.name || "Component"})`;
  return Localized;
};

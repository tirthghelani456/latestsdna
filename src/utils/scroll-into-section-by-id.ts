let timeOut;

export const ScrollIntoSectionById = (selectedSectionId: string) => {
  if (selectedSectionId) {
    const element = document.getElementById(selectedSectionId);
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (element) {
      clearTimeout(timeOut);
      element.style.animation = '2s ease-out bgcolorchange';
      timeOut = setTimeout(() => {
        element.style.animation = null;
      }, 2000);
    }
  }
};

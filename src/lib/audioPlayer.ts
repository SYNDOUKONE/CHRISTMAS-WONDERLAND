export const audioElementRef: { current: HTMLAudioElement | null } = { current: null };

export const playAudioElement = async () => {
  const element = audioElementRef.current;
  if (!element) return false;
  try {
    await element.play();
    return true;
  } catch {
    return false;
  }
};

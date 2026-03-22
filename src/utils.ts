export const makeId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const makeOsNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = Math.floor(Math.random() * 9000) + 1000;
  return `OS-${y}${m}${d}-${suffix}`;
};

export const formatDateTime = (value: string) => {
  const date = new Date(value);
  return `${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};
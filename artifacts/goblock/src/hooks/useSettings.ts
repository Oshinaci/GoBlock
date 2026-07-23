import { useSettingsStore } from '@/store/settingsStore';

export function useSettings() {
  return useSettingsStore();
}

export function useCurrencyFormatter() {
  const { currency } = useSettingsStore();

  return (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };
}

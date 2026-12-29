import type { ManifestProduct, RecipientAddress } from '../types/shipment';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatCityPostal(address: RecipientAddress): string {
  const cityState = [address.city, address.state].filter(Boolean).join(', ');
  return [cityState, address.postalCode].filter(Boolean).join(' ');
}

export function formatFullAddress(address: RecipientAddress): string {
  const cityPart = formatCityPostal(address);
  return [address.address, cityPart].filter(Boolean).join(', ');
}

export function formatManifestSummary(products: ManifestProduct[]): string {
  if (products.length === 0) {
    return '0 items';
  }
  const titles = products.map((item) => item.title).join(', ');
  const label = products.length === 1 ? '1 item' : `${products.length} items`;
  return `${label}: ${titles}`;
}

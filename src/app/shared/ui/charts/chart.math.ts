export function chartScale(value: number, domainMin: number, domainMax: number, rangeMin: number, rangeMax: number): number {
  if (domainMax === domainMin) return (rangeMin + rangeMax) / 2;
  return rangeMin + ((value - domainMin) / (domainMax - domainMin)) * (rangeMax - rangeMin);
}

export function linePath(values: number[], width: number, height: number, padding = 8): string {
  if (values.length === 0) return '';
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const step = values.length > 1 ? (width - padding * 2) / (values.length - 1) : 0;
  return values.map((value, index) => {
    const x = padding + index * step;
    const y = chartScale(value, min, max, height - padding, padding);
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
}

export function donutSegments(values: number[], radius: number, circumference: number): { offset: number; length: number }[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  let offset = 0;
  return values.map((value) => {
    const length = total === 0 ? 0 : (value / total) * circumference;
    const segment = { offset: -offset, length };
    offset += length;
    return segment;
  }).filter(() => radius >= 0);
}

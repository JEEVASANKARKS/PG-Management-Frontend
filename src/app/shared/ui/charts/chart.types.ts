export interface ChartPoint {
  label: string;
  value: number;
}

export interface ChartSeries {
  label: string;
  values: number[];
  tone?: 'brand' | 'teal' | 'amber' | 'pink' | 'sky' | 'lime';
}

export interface ChartBarItem {
  label: string;
  values: number[];
}

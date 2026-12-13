export interface UiDataTableColumn<T> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'right';
}

export interface UiFilterChip {
  label: string;
  value: string;
  active?: boolean;
}

export interface UiTabItem {
  label: string;
  link?: string;
  value?: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface UiStepperItem {
  label: string;
  description?: string;
  complete?: boolean;
  active?: boolean;
}

export interface UiTimelineItem {
  at: string;
  title: string;
  detail?: string;
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
}

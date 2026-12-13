import { GatePass, GatePassType, Visitor } from '@core/models';

export const GATE_PASS_TYPE_LABELS: Record<GatePassType, string> = {
  late_entry: 'Late entry',
  overnight_out: 'Overnight out',
  guest_stay: 'Guest stay',
};

export interface VisitorListItem extends Visitor {
  propertyName: string;
  tenantName: string;
}

export interface GatePassListItem extends GatePass {
  propertyName: string;
  tenantName: string;
  typeLabel: string;
  decidedByName?: string;
}

export interface CreateVisitorValue {
  propertyId: string;
  tenantId: string;
  name: string;
  phone: string;
  purpose: string;
  expectedAt?: string;
}

export interface CreateGatePassValue {
  type: GatePassType;
  from: string;
  to: string;
  reason: string;
}

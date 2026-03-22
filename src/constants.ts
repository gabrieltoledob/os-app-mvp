import { OsStatus } from "./types";

export const STORAGE_KEY = '@os-offline-mvp/orders';

export const STATUS_LABELS: Record<OsStatus, string> = {
  pendente: 'Pendentes',
  em_atendimento: 'Em atendimento',
  finalizada: 'Finalizadas',
};
import type { ClimateFeature } from '../types/landing';

export const COMPANY_NAME = 'PDDuoClima';

export const LOGO_IMAGE_URL = '/pdduoclima.png';

export const PEDRO_PORTRAIT_URL = '/images/pedro_braco_cruzado.jpg';

export const WHATSAPP_URL = (() => {
  const phone = '553186254444';
  const message = 'Olá PDDuoClima!\nGostaria de um orçamento, poderia me auxiliar?';
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
})();

export const CLIMATE_FEATURES: ClimateFeature[] = [
  {
    id: 'installation',
    indexLabel: '01',
    title: 'Instalação',
    summary:
      'Montagem precisa de aparelhos split e inverter com teste de vácuo, estanqueidade e elétrica dedicada.',
    metric: 'Garantia de 12 meses',
    iconName: 'wrench',
    bladeYawRad: -0.52,
    bladePitchRad: 0.62,
    targetPercentX: 12.5,
  },
  {
    id: 'repair',
    indexLabel: '02',
    title: 'Reparo',
    summary:
      'Diagnóstico ágil e conserto de placas inverter, compressores, capacitores, sensores e vazamentos.',
    metric: 'Atendimento rápido',
    iconName: 'thermometer',
    bladeYawRad: -0.18,
    bladePitchRad: 0.56,
    targetPercentX: 37.5,
  },
  {
    id: 'maintenance',
    indexLabel: '03',
    title: 'Manutenção',
    summary:
      'Revisão preventiva periódica de serpentinas, dreno e pressão para preservar eficiência e durabilidade.',
    metric: 'Até 30% de economia',
    iconName: 'shield',
    bladeYawRad: 0.18,
    bladePitchRad: 0.56,
    targetPercentX: 62.5,
  },
  {
    id: 'sanitization',
    indexLabel: '04',
    title: 'Limpeza e sanitização',
    summary:
      'Higienização profunda de turbina e evaporadora com ação antibacteriana para um fluxo de ar puro e sem odores.',
    metric: 'Fluxo 99,9% limpo',
    iconName: 'wind',
    bladeYawRad: 0.52,
    bladePitchRad: 0.62,
    targetPercentX: 87.5,
  },
];

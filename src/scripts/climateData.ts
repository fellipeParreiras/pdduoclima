import type { ClimateFeature } from '../types/landing';

export const COMPANY_NAME = 'PD DuoClima';

export const LOGO_LIGHT_BG_URL = '/pdduoclima-logo-fundo-claro.svg';

export const LOGO_DARK_BG_URL = '/pdduoclima-logo-fundo-escuro.svg';

export const LOGO_IMAGE_URL = LOGO_LIGHT_BG_URL;

export const PEDRO_PORTRAIT_URL = '/images/pedro_braco_cruzado.png';

export const PEDRO_FRONT_PORTRAIT_URL = '/images/pedro_frente.png';

/**
 * Single source of truth for the business phone number.
 * Change it here and every tel:/WhatsApp link and visible label follows.
 */
export const CONTACT_PHONE_DIGITS = '5531995377762';
export const CONTACT_PHONE_DISPLAY = '(31) 99537-7762';
export const CONTACT_PHONE_TEL_URL = `tel:+${CONTACT_PHONE_DIGITS}`;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${CONTACT_PHONE_DIGITS}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_URL = buildWhatsAppUrl(
  'Olá PD DuoClima!\nGostaria de um orçamento, poderia me auxiliar?'
);

export const CLIMATE_FEATURES: ClimateFeature[] = [
  {
    id: 'installation',
    indexLabel: '01',
    title: 'Instalação',
    summary:
      'Montagem precisa de aparelhos split e inverter com teste de vácuo, estanqueidade e elétrica dedicada.',
    metric: 'Teste de vácuo e estanqueidade',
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

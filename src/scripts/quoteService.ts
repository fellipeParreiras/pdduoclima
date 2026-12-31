import { buildWhatsAppUrl } from './climateData';
import type {
  QuoteFormState,
  ServiceLocationType,
  ServiceTypeId,
} from '../types/quote';

export const SERVICE_LOCATION_OPTIONS: Array<{
  id: ServiceLocationType;
  label: string;
}> = [
  { id: 'casa', label: 'Na minha casa' },
  { id: 'empresa', label: 'Na minha empresa' },
  { id: 'envio', label: 'Gostaria de enviar o equipamento para reparo' },
];

export const SERVICE_TYPE_OPTIONS: Array<{
  id: ServiceTypeId;
  label: string;
}> = [
  { id: 'instalacao', label: 'Instalação' },
  { id: 'manutencao_preventiva', label: 'Manutenção preventiva' },
  { id: 'manutencao_corretiva', label: 'Manutenção corretiva (conserto)' },
  { id: 'higienizacao', label: 'Higienização e limpeza' },
  { id: 'desinstalacao', label: 'Desinstalação' },
  { id: 'substituicao', label: 'Substituição de equipamento' },
  { id: 'projeto', label: 'Projeto de climatização' },
  { id: 'contrato', label: 'Contrato de manutenção' },
  { id: 'outro', label: 'Outro' },
];

export const EQUIPMENT_TYPE_OPTIONS = [
  'Não sei',
  'Split',
  'Multi Split',
  'Cassete',
  'Piso-teto',
  'Janela',
  'Sistema central',
  'Outro',
] as const;

export const BTU_SUGGESTIONS = [
  'Não sei',
  '9.000 BTUs',
  '12.000 BTUs',
  '16.000 BTUs',
  '18.000 BTUs',
  '24.000 BTUs',
  '30.000+ BTUs',
  'Outro',
];

export const POPULAR_BR_AC_BRAND_SUGGESTIONS = [
  'LG',
  'LG Dual Inverter',
  'Samsung',
  'Samsung WindFree',
  'Elgin',
  'Elgin Eco Inverter',
  'Midea',
  'Midea Xtreme Save',
  'Springer Midea',
  'Daikin',
  'Daikin EcoSwing',
  'Gree',
  'Gree Eco Garden',
  'Fujitsu',
  'Fujitsu Airstage',
  'Philco',
  'TCL',
  'Carrier',
  'Consul',
  'Electrolux',
  'Agratto',
  'Hitachi',
  'Hisense',
  'Komeco',
  'Comfee',
  'York',
  'Trane',
  'Toshiba',
  'Mitsubishi Electric',
  'Olimpia Splendid',
] as const;

export const DESIRED_TIMING_OPTIONS = [
  'O mais breve possível',
  'Próximos 7 dias',
  'Próximos 30 dias',
  'Sem previsão definida',
] as const;

export const INITIAL_QUOTE_STATE: QuoteFormState = {
  location: {
    searchQuery: '',
    cep: '',
    street: '',
    neighborhood: '',
    city: '',
    state: '',
    formattedAddress: '',
    lat: -19.9167,
    lng: -43.9345,
    mapConfirmed: false,
  },
  serviceLocation: 'casa',
  serviceType: '',
  otherServiceDescription: '',
  equipment: {
    hasEquipment: '',
    equipmentType: '',
    brandModel: '',
    btus: '',
    customBtus: '',
    quantity: '1',
  },
  additional: {
    environmentsCount: '',
    areaSqm: '',
    areaUnknown: false,
    hasInfrastructure: '',
    isWorking: '',
    problemDescription: '',
    lastMaintenance: '',
    companyName: '',
    businessSegment: '',
    corporateAreaSqm: '',
    recurringContractInterest: '',
    shippingProblem: '',
    originCity: '',
    canTransportToCompany: '',
    extraNotes: '',
  },
  contact: {
    fullName: '',
    whatsapp: '',
    isWhatsapp: true,
    email: '',
    bestContactTime: '',
    desiredTiming: '',
  },
};

export function extractCepDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 8);
}

export function formatPhoneBr(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Detects Brazilian landline (telefone fixo): 10 digits with the first local
 * digit in the 2-5 range (e.g. (31) 3333-4444).
 */
export function isBrazilianLandline(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 10) return false;
  const firstLocalDigit = digits[2];
  return firstLocalDigit >= '2' && firstLocalDigit <= '5';
}

export interface CepLookupResult {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  formatted: string;
}

export async function lookupBrazilianCep(
  rawCep: string
): Promise<CepLookupResult | null> {
  const digits = extractCepDigits(rawCep);
  if (digits.length !== 8) return null;

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
  if (!response.ok) return null;

  const data = (await response.json()) as {
    erro?: boolean;
    cep?: string;
    logradouro?: string;
    bairro?: string;
    localidade?: string;
    uf?: string;
  };

  if (data.erro || !data.localidade) return null;

  const parts = [
    data.logradouro,
    data.bairro,
    `${data.localidade} - ${data.uf ?? ''}`.trim(),
    data.cep,
  ].filter(Boolean);

  return {
    cep: data.cep ?? digits,
    street: data.logradouro ?? '',
    neighborhood: data.bairro ?? '',
    city: data.localidade ?? '',
    state: data.uf ?? '',
    formatted: parts.join(', '),
  };
}

export async function geocodeAddressProxy(address: string): Promise<{
  lat: number;
  lng: number;
  formattedAddress: string;
} | null> {
  const res = await fetch(
    `/api/geocode?address=${encodeURIComponent(address)}`
  );
  if (res.status === 429) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return null;
  }
  if (!res.ok) return null;

  const data = (await res.json()) as {
    results?: Array<{
      formattedAddress?: string;
      location?: { latitude?: number; longitude?: number };
    }>;
  };

  const first = data.results?.[0];
  if (!first?.location) return null;

  const { latitude, longitude } = first.location;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }

  return {
    lat: latitude,
    lng: longitude,
    formattedAddress: first.formattedAddress ?? address,
  };
}

export async function reverseGeocodeProxy(
  lat: number,
  lng: number
): Promise<string | null> {
  const res = await fetch(
    `/api/reverse-geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
  );
  if (res.status === 429) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return null;
  }
  if (!res.ok) return null;

  const data = (await res.json()) as {
    results?: Array<{ formattedAddress?: string }>;
  };
  return data.results?.[0]?.formattedAddress ?? null;
}

export function buildQuoteWhatsAppUrl(state: QuoteFormState): string {
  const serviceLabel =
    SERVICE_TYPE_OPTIONS.find((s) => s.id === state.serviceType)?.label ??
    'Não informado';
  const locLabel =
    SERVICE_LOCATION_OPTIONS.find((l) => l.id === state.serviceLocation)
      ?.label ?? 'Não informado';

  const hasEquipmentMap: Record<string, string> = {
    sim: 'Sim, já possuo',
    nao: 'Ainda não possuo',
  };
  const infrastructureMap: Record<string, string> = {
    sim: 'Sim, já existe',
    nao: 'Não existe',
    nao_sei: 'Não sei',
  };
  const workingMap: Record<string, string> = {
    sim: 'Sim, funcionando',
    parcial: 'Funciona parcialmente',
    nao: 'Não liga / não gela',
  };
  const contractInterestMap: Record<string, string> = {
    sim: 'Sim',
    nao: 'Não',
    talvez: 'Quero avaliar',
  };
  const transportMap: Record<string, string> = {
    sim: 'Sim, posso levar/enviar',
    nao: 'Preciso de retirada',
  };

  const isInstallOrProject =
    state.serviceType === 'instalacao' ||
    state.serviceType === 'projeto' ||
    state.serviceType === 'substituicao';
  const isMaintenanceOrRepair =
    state.serviceType === 'manutencao_preventiva' ||
    state.serviceType === 'manutencao_corretiva' ||
    state.serviceType === 'higienizacao' ||
    state.serviceType === 'desinstalacao' ||
    state.serviceType === 'contrato';

  const sections: string[] = [
    'Olá PD DuoClima! Gostaria de solicitar um orçamento com os detalhes abaixo:',
  ];

  // 1. Local e Serviço
  const locationLines = [
    '*Local e Serviço*',
    `Onde será realizado: ${locLabel}`,
    `Serviço: ${serviceLabel}${
      state.serviceType === 'outro' && state.otherServiceDescription.trim()
        ? ` — ${state.otherServiceDescription.trim()}`
        : ''
    }`,
  ];

  const primaryAddress =
    state.location.formattedAddress.trim() || state.location.searchQuery.trim();
  const normalizedAddress = primaryAddress.toLowerCase();

  if (primaryAddress) {
    locationLines.push(`Endereço: ${primaryAddress}`);
  }
  if (
    state.location.cep.trim() &&
    !normalizedAddress.includes(state.location.cep.trim().toLowerCase())
  ) {
    locationLines.push(`CEP: ${state.location.cep.trim()}`);
  }
  if (
    state.location.street.trim() &&
    !normalizedAddress.includes(state.location.street.trim().toLowerCase())
  ) {
    locationLines.push(`Rua: ${state.location.street.trim()}`);
  }
  if (
    state.location.neighborhood.trim() &&
    !normalizedAddress.includes(
      state.location.neighborhood.trim().toLowerCase()
    )
  ) {
    locationLines.push(`Bairro: ${state.location.neighborhood.trim()}`);
  }
  const cityState = [state.location.city.trim(), state.location.state.trim()]
    .filter(Boolean)
    .join(' - ');
  if (
    cityState &&
    !normalizedAddress.includes(state.location.city.trim().toLowerCase())
  ) {
    locationLines.push(`Cidade/UF: ${cityState}`);
  }
  sections.push(locationLines.join('\n'));

  // 2. Equipamento
  const equipmentLines = ['*Equipamento*'];
  if (state.equipment.hasEquipment) {
    equipmentLines.push(
      `Já possui aparelho: ${hasEquipmentMap[state.equipment.hasEquipment] ?? state.equipment.hasEquipment}`
    );
  }
  if (
    state.equipment.hasEquipment !== 'nao' &&
    state.equipment.equipmentType.trim()
  ) {
    equipmentLines.push(`Tipo: ${state.equipment.equipmentType.trim()}`);
  }
  if (state.equipment.brandModel.trim()) {
    equipmentLines.push(`Marca/Modelo: ${state.equipment.brandModel.trim()}`);
  }
  const capacityText =
    state.equipment.btus === 'Outro'
      ? state.equipment.customBtus.trim()
        ? `${state.equipment.customBtus.trim()} BTUs`
        : 'Outro (não informado)'
      : state.equipment.btus.trim();
  if (capacityText) {
    equipmentLines.push(`Capacidade: ${capacityText}`);
  }
  equipmentLines.push(
    `Quantidade: ${state.equipment.quantity.trim() || '1'} un.`
  );
  sections.push(equipmentLines.join('\n'));

  // 3. Detalhes adicionais
  const installLines: string[] = [];
  if (isInstallOrProject) {
    if (state.additional.environmentsCount.trim()) {
      installLines.push(
        `Ambientes: ${state.additional.environmentsCount.trim()}`
      );
    }
    if (state.additional.areaUnknown) {
      installLines.push('Área aproximada: Não sei');
    } else if (state.additional.areaSqm.trim()) {
      installLines.push(`Área aproximada: ${state.additional.areaSqm.trim()} m²`);
    }
    if (state.additional.hasInfrastructure) {
      installLines.push(
        `Infraestrutura: ${infrastructureMap[state.additional.hasInfrastructure] ?? state.additional.hasInfrastructure}`
      );
    }
  }
  if (installLines.length > 0) {
    sections.push(['*Detalhes para instalação/projeto*', ...installLines].join('\n'));
  }

  const maintenanceLines: string[] = [];
  if (isMaintenanceOrRepair) {
    if (state.additional.isWorking) {
      maintenanceLines.push(
        `Está funcionando: ${workingMap[state.additional.isWorking] ?? state.additional.isWorking}`
      );
    }
    if (state.additional.problemDescription.trim()) {
      maintenanceLines.push(
        `Problema informado: ${state.additional.problemDescription.trim()}`
      );
    }
    if (state.additional.lastMaintenance.trim()) {
      maintenanceLines.push(
        `Última manutenção: ${state.additional.lastMaintenance.trim()}`
      );
    }
  }
  if (maintenanceLines.length > 0) {
    sections.push(
      ['*Detalhes de manutenção/conserto*', ...maintenanceLines].join('\n')
    );
  }

  if (state.serviceLocation === 'empresa') {
    const companyLines: string[] = [];
    if (state.additional.companyName.trim()) {
      companyLines.push(`Empresa: ${state.additional.companyName.trim()}`);
    }
    if (state.additional.businessSegment.trim()) {
      companyLines.push(`Segmento: ${state.additional.businessSegment.trim()}`);
    }
    if (state.additional.corporateAreaSqm.trim()) {
      companyLines.push(
        `Área total aproximada: ${state.additional.corporateAreaSqm.trim()}`
      );
    }
    if (state.additional.recurringContractInterest) {
      companyLines.push(
        `Interesse em contrato recorrente: ${contractInterestMap[state.additional.recurringContractInterest] ?? state.additional.recurringContractInterest}`
      );
    }
    if (companyLines.length > 0) {
      sections.push(['*Informações da empresa*', ...companyLines].join('\n'));
    }
  }

  if (state.serviceLocation === 'envio') {
    const shippingLines: string[] = [];
    if (state.additional.shippingProblem.trim()) {
      shippingLines.push(
        `Problema apresentado: ${state.additional.shippingProblem.trim()}`
      );
    }
    if (state.additional.originCity.trim()) {
      shippingLines.push(
        `Cidade de origem: ${state.additional.originCity.trim()}`
      );
    }
    if (state.additional.canTransportToCompany) {
      shippingLines.push(
        `Transporte até a empresa: ${transportMap[state.additional.canTransportToCompany] ?? state.additional.canTransportToCompany}`
      );
    }
    if (shippingLines.length > 0) {
      sections.push(['*Envio para reparo*', ...shippingLines].join('\n'));
    }
  }

  if (state.additional.extraNotes.trim()) {
    sections.push(
      `*Observações adicionais*\n${state.additional.extraNotes.trim()}`
    );
  }

  // 4. Contato
  const contactLines = ['*Dados para contato*'];
  if (state.contact.fullName.trim()) {
    contactLines.push(`Nome: ${state.contact.fullName.trim()}`);
  }
  if (state.contact.whatsapp.trim()) {
    contactLines.push(
      `Telefone: ${state.contact.whatsapp.trim()}${
        state.contact.isWhatsapp ? ' (WhatsApp)' : ' (Não é WhatsApp)'
      }`
    );
  }
  if (state.contact.email.trim()) {
    contactLines.push(`E-mail: ${state.contact.email.trim()}`);
  }
  contactLines.push(
    `Melhor horário: ${state.contact.bestContactTime.trim() || 'Qualquer horário comercial'}`
  );
  if (state.contact.desiredTiming.trim()) {
    contactLines.push(`Prazo desejado: ${state.contact.desiredTiming.trim()}`);
  }
  sections.push(contactLines.join('\n'));

  return buildWhatsAppUrl(sections.join('\n\n'));
}

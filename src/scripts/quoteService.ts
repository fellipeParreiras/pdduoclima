import type {
  QuoteFormState,
  QuoteSubmissionResult,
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
  '18.000 BTUs',
  '24.000 BTUs',
  '30.000+ BTUs',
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
    quantity: '1',
    photos: [],
  },
  additional: {
    environmentsCount: '',
    areaSqm: '',
    hasInfrastructure: '',
    equipmentSupply: '',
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
    extraMedia: [],
  },
  contact: {
    fullName: '',
    whatsapp: '',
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
  if (digits.length <= 7) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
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

export async function submitQuoteRequest(
  state: QuoteFormState
): Promise<QuoteSubmissionResult> {
  const res = await fetch('/api/quotes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });

  const data = (await res.json()) as QuoteSubmissionResult & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Não foi possível enviar o orçamento.');
  }
  return data;
}

export function buildQuoteWhatsAppUrl(
  state: QuoteFormState,
  protocol: string
): string {
  const serviceLabel =
    SERVICE_TYPE_OPTIONS.find((s) => s.id === state.serviceType)?.label ??
    'Não informado';
  const locLabel =
    SERVICE_LOCATION_OPTIONS.find((l) => l.id === state.serviceLocation)
      ?.label ?? '';

  const lines = [
    `Olá PDDuoClima! Acabei de enviar o orçamento #${protocol}.`,
    `Nome: ${state.contact.fullName}`,
    `Serviço: ${serviceLabel}`,
    `Local: ${locLabel}`,
    state.location.formattedAddress || state.location.searchQuery
      ? `Endereço: ${state.location.formattedAddress || state.location.searchQuery}`
      : '',
    state.equipment.equipmentType
      ? `Equipamento: ${state.equipment.equipmentType} (${state.equipment.quantity || '1'} un.)`
      : '',
    state.contact.desiredTiming
      ? `Prazo: ${state.contact.desiredTiming}`
      : '',
  ].filter(Boolean);

  return `https://wa.me/553186254444?text=${encodeURIComponent(lines.join('\n'))}`;
}

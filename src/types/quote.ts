export type ServiceLocationType = 'casa' | 'empresa' | 'envio';

export type ServiceTypeId =
  | 'instalacao'
  | 'manutencao_preventiva'
  | 'manutencao_corretiva'
  | 'higienizacao'
  | 'desinstalacao'
  | 'substituicao'
  | 'projeto'
  | 'contrato'
  | 'outro';

export type EquipmentTypeOption =
  | 'Não sei'
  | 'Split'
  | 'Multi Split'
  | 'Cassete'
  | 'Piso-teto'
  | 'Janela'
  | 'Sistema central'
  | 'Outro'
  | '';

export type DesiredTimingOption =
  | 'O mais breve possível'
  | 'Próximos 7 dias'
  | 'Próximos 30 dias'
  | 'Sem previsão definida'
  | '';

export interface QuoteLocationState {
  searchQuery: string;
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  mapConfirmed: boolean;
}

export interface QuoteEquipmentState {
  hasEquipment: 'sim' | 'nao' | '';
  equipmentType: EquipmentTypeOption;
  brandModel: string;
  btus: string;
  customBtus: string;
  quantity: string;
}

export interface QuoteAdditionalState {
  // Installations & projects
  environmentsCount: string;
  areaSqm: string;
  areaUnknown: boolean;
  hasInfrastructure: 'sim' | 'nao' | 'nao_sei' | '';
  // Maintenance & repairs
  isWorking: 'sim' | 'parcial' | 'nao' | '';
  problemDescription: string;
  lastMaintenance: string;
  // Corporate customers
  companyName: string;
  businessSegment: string;
  corporateAreaSqm: string;
  recurringContractInterest: 'sim' | 'nao' | 'talvez' | '';
  // Equipment shipping
  shippingProblem: string;
  originCity: string;
  canTransportToCompany: 'sim' | 'nao' | '';
  // General notes
  extraNotes: string;
}

export interface QuoteContactState {
  fullName: string;
  whatsapp: string;
  isWhatsapp: boolean;
  email: string;
  bestContactTime: string;
  desiredTiming: DesiredTimingOption;
}

export interface QuoteFormState {
  location: QuoteLocationState;
  serviceLocation: ServiceLocationType;
  serviceType: ServiceTypeId | '';
  otherServiceDescription: string;
  equipment: QuoteEquipmentState;
  additional: QuoteAdditionalState;
  contact: QuoteContactState;
}

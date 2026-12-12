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

export interface UploadedMediaItem {
  id: string;
  name: string;
  kind: 'image' | 'video';
  sizeBytes: number;
  previewUrl: string;
}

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
  quantity: string;
  photos: UploadedMediaItem[];
}

export interface QuoteAdditionalState {
  // Installations & projects
  environmentsCount: string;
  areaSqm: string;
  hasInfrastructure: 'sim' | 'nao' | 'nao_sei' | '';
  equipmentSupply: 'ja_adquirido' | 'fornecido_empresa' | '';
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
  // General notes and optional media
  extraNotes: string;
  extraMedia: UploadedMediaItem[];
}

export interface QuoteContactState {
  fullName: string;
  whatsapp: string;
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

export interface QuoteSubmissionResult {
  ok: boolean;
  protocol: string;
  receivedAt: string;
}

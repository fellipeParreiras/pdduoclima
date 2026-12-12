export type SectionId = 'hero' | 'orcamento';

export type AirflowPresetMode = 'hero' | 'teste';

export type TesteAirflowIntensity = 'gentle' | 'cooling' | 'turbo';

export interface ClimateFeature {
  id: string;
  indexLabel: string;
  title: string;
  summary: string;
  metric: string;
  iconName: 'wrench' | 'thermometer' | 'shield' | 'wind';
  bladeYawRad: number;
  bladePitchRad: number;
  targetPercentX: number;
}

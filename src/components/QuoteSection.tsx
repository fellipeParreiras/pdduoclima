import { useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  Edit3,
  MessageCircle,
  Upload,
  X,
} from 'lucide-react';
import {
  BTU_SUGGESTIONS,
  DESIRED_TIMING_OPTIONS,
  EQUIPMENT_TYPE_OPTIONS,
  INITIAL_QUOTE_STATE,
  POPULAR_BR_AC_BRAND_SUGGESTIONS,
  SERVICE_LOCATION_OPTIONS,
  SERVICE_TYPE_OPTIONS,
  buildQuoteWhatsAppUrl,
  formatPhoneBr,
  scrollToSection,
  submitQuoteRequest,
} from '../scripts';
import type {
  EquipmentTypeOption,
  QuoteFormState,
  QuoteSubmissionResult,
  UploadedMediaItem,
} from '../types/quote';
import { AirflowBackground } from './AirflowBackground';
import { BrandEmblem, QUICK_SELECT_BRANDS } from './BrandLogos';
import { LocationMapPicker } from './LocationMapPicker';
import {
  AutocompleteList,
  AutocompleteOptionButton,
  AutocompleteWrapper,
  BrandQuickButton,
  BrandQuickRow,
  ChoiceButton,
  ChoiceRow,
  ConditionalGroupDivider,
  ConfirmationActionRow,
  ConfirmationHeaderRow,
  ConfirmationPanel,
  DarkInput,
  DarkSelect,
  DarkTextArea,
  EditStepButton,
  FieldLabel,
  FormErrorBanner,
  FormFooterNav,
  MediaFileName,
  MediaPreviewGrid,
  MediaPreviewItem,
  OptionCardButton,
  PrimaryActionButton,
  ProtocolBadge,
  QuestionHint,
  QuestionTitle,
  QuoteContainer,
  QuoteFormCard,
  QuoteWrapper,
  RemoveMediaButton,
  SecondaryActionButton,
  SectionHeading,
  SectionIntro,
  SectionKicker,
  SectionLead,
  ServiceGrid,
  SliderOptionButton,
  SliderThumb,
  SliderTrack,
  StepNumber,
  StepSectionBlock,
  StepTabButton,
  StepperBar,
  SummaryBlock,
  SummaryBlockHeader,
  SummaryBlockTitle,
  SummaryGrid,
  SummaryLine,
  TwoColFields,
  UploadDropZone,
  WhatsAppConfirmAnchor,
} from './QuoteSection.styles';

const STORAGE_KEY = 'pdduoclima_quote_draft_v1';

const STEP_LABELS = [
  'Local e Serviço',
  'Equipamento',
  'Detalhes',
  'Contato',
  'Resumo',
];

function loadSavedDraft(): QuoteFormState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_QUOTE_STATE;
    const parsed = JSON.parse(raw) as Partial<QuoteFormState>;
    return {
      ...INITIAL_QUOTE_STATE,
      ...parsed,
      location: { ...INITIAL_QUOTE_STATE.location, ...parsed.location },
      equipment: {
        ...INITIAL_QUOTE_STATE.equipment,
        ...parsed.equipment,
        photos: [],
      },
      additional: {
        ...INITIAL_QUOTE_STATE.additional,
        ...parsed.additional,
        extraMedia: [],
      },
      contact: { ...INITIAL_QUOTE_STATE.contact, ...parsed.contact },
    };
  } catch {
    return INITIAL_QUOTE_STATE;
  }
}

async function readFilesAsPreviews(
  files: FileList | null,
  allowVideo: boolean
): Promise<UploadedMediaItem[]> {
  if (!files || files.length === 0) return [];
  const items: UploadedMediaItem[] = [];

  for (const file of Array.from(files)) {
    const isImage = file.type.startsWith('image/');
    const isVideo = allowVideo && file.type.startsWith('video/');
    if (!isImage && !isVideo) continue;
    if (file.size > 15 * 1024 * 1024) continue;

    if (isImage) {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      });
      if (!dataUrl) continue;
      items.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        kind: 'image',
        sizeBytes: file.size,
        previewUrl: dataUrl,
      });
    } else {
      items.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        kind: 'video',
        sizeBytes: file.size,
        previewUrl: URL.createObjectURL(file),
      });
    }
  }

  return items;
}

export function QuoteSection() {
  const [formState, setFormState] = useState<QuoteFormState>(loadSavedDraft);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [highestVisited, setHighestVisited] = useState<number>(0);
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<QuoteSubmissionResult | null>(null);
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const [brandHighlightIndex, setBrandHighlightIndex] = useState(0);
  const brandInputRef = useRef<HTMLInputElement | null>(null);

  const brandSuggestions = useMemo(() => {
    const query = formState.equipment.brandModel.trim().toLowerCase();
    if (!query) {
      return POPULAR_BR_AC_BRAND_SUGGESTIONS.slice(0, 8);
    }
    return POPULAR_BR_AC_BRAND_SUGGESTIONS.filter((item) => {
      const lower = item.toLowerCase();
      return lower.includes(query) && lower !== query;
    }).slice(0, 8);
  }, [formState.equipment.brandModel]);

  // Preserve entered text/selections automatically across navigation/reloads
  useEffect(() => {
    try {
      const serializable: QuoteFormState = {
        ...formState,
        equipment: { ...formState.equipment, photos: [] },
        additional: { ...formState.additional, extraMedia: [] },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors
    }
  }, [formState]);

  const serviceLocationIndex = Math.max(
    0,
    SERVICE_LOCATION_OPTIONS.findIndex(
      (opt) => opt.id === formState.serviceLocation
    )
  );

  const isInstallOrProject =
    formState.serviceType === 'instalacao' ||
    formState.serviceType === 'projeto' ||
    formState.serviceType === 'substituicao';

  const isMaintenanceOrRepair =
    formState.serviceType === 'manutencao_preventiva' ||
    formState.serviceType === 'manutencao_corretiva' ||
    formState.serviceType === 'higienizacao' ||
    formState.serviceType === 'desinstalacao' ||
    formState.serviceType === 'contrato';

  const isCorporate = formState.serviceLocation === 'empresa';
  const isShipping = formState.serviceLocation === 'envio';

  const goToStep = (targetStep: number) => {
    setStepError(null);
    setCurrentStep(targetStep);
    setHighestVisited((prev) => Math.max(prev, targetStep));
  };

  const validateAndAdvance = () => {
    if (currentStep === 0) {
      if (!formState.serviceType) {
        setStepError('Selecione qual serviço você precisa para continuar.');
        return;
      }
      if (
        formState.serviceLocation !== 'envio' &&
        !formState.location.searchQuery.trim() &&
        !formState.location.mapConfirmed
      ) {
        setStepError(
          'Informe seu endereço, CEP ou marque o local no mapa para prosseguir.'
        );
        return;
      }
    }

    if (currentStep === 3) {
      if (formState.contact.fullName.trim().length < 2) {
        setStepError('Por favor, informe seu nome completo.');
        return;
      }
      if (formState.contact.whatsapp.replace(/\D/g, '').length < 10) {
        setStepError('Informe um número de WhatsApp válido com DDD.');
        return;
      }
      if (
        formState.contact.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.contact.email.trim())
      ) {
        setStepError('O e-mail informado não parece válido.');
        return;
      }
    }

    goToStep(Math.min(STEP_LABELS.length - 1, currentStep + 1));
  };

  const handleEquipmentPhotoUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const uploaded = await readFilesAsPreviews(event.target.files, false);
    if (uploaded.length > 0) {
      setFormState((prev) => ({
        ...prev,
        equipment: {
          ...prev.equipment,
          photos: [...prev.equipment.photos, ...uploaded],
        },
      }));
    }
    event.target.value = '';
  };

  const handleExtraMediaUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const uploaded = await readFilesAsPreviews(event.target.files, true);
    if (uploaded.length > 0) {
      setFormState((prev) => ({
        ...prev,
        additional: {
          ...prev.additional,
          extraMedia: [...prev.additional.extraMedia, ...uploaded],
        },
      }));
    }
    event.target.value = '';
  };

  const handleSubmitQuote = async () => {
    if (formState.contact.fullName.trim().length < 2) {
      setStepError('Informe seu nome completo na etapa de Contato.');
      return;
    }
    if (formState.contact.whatsapp.replace(/\D/g, '').length < 10) {
      setStepError('Informe um número de WhatsApp válido na etapa de Contato.');
      return;
    }

    setStepError(null);
    setSubmitting(true);
    try {
      const payloadToSend: QuoteFormState = {
        ...formState,
        equipment: {
          ...formState.equipment,
          photos: formState.equipment.photos.map((p) => ({
            ...p,
            previewUrl: p.name,
          })),
        },
        additional: {
          ...formState.additional,
          extraMedia: formState.additional.extraMedia.map((m) => ({
            ...m,
            previewUrl: m.name,
          })),
        },
      };

      const result = await submitQuoteRequest(payloadToSend);
      setSubmissionResult(result);
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      setStepError(
        err instanceof Error
          ? err.message
          : 'Erro ao enviar solicitação. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNewQuote = () => {
    setFormState(INITIAL_QUOTE_STATE);
    setSubmissionResult(null);
    setCurrentStep(0);
    setHighestVisited(0);
    setStepError(null);
  };

  const serviceLabel =
    SERVICE_TYPE_OPTIONS.find((opt) => opt.id === formState.serviceType)
      ?.label ?? 'Não selecionado';
  const serviceLocationLabel =
    SERVICE_LOCATION_OPTIONS.find(
      (opt) => opt.id === formState.serviceLocation
    )?.label ?? '';

  return (
    <QuoteWrapper id="orcamento" aria-label="Solicitação de orçamento PDDuoClima">
      <AirflowBackground mode="teste" intensity="cooling" />

      <QuoteContainer>
        <SectionIntro>
          <SectionKicker>Atendimento PDDuoClima · Orçamento Online</SectionKicker>
          <SectionHeading>Solicite seu orçamento sob medida</SectionHeading>
          <SectionLead>
            Responda apenas o essencial sobre seu local e aparelho para que
            nossa equipe técnica envie uma proposta rápida e precisa.
          </SectionLead>
        </SectionIntro>

        {!submissionResult && (
          <StepperBar role="tablist" aria-label="Etapas do orçamento">
            {STEP_LABELS.map((label, idx) => {
              const reachable = idx <= highestVisited || idx <= currentStep;
              return (
                <StepTabButton
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={currentStep === idx}
                  $active={currentStep === idx}
                  $completed={idx < currentStep}
                  onClick={() => {
                    if (reachable) goToStep(idx);
                  }}
                >
                  <StepNumber $active={currentStep === idx}>{idx + 1}</StepNumber>
                  <span className="step-label">{label}</span>
                </StepTabButton>
              );
            })}
          </StepperBar>
        )}

        <QuoteFormCard>
          {submissionResult ? (
            <ConfirmationPanel>
              <ConfirmationHeaderRow>
                <CheckCircle2 size={28} color="#38BDF8" />
                <QuestionTitle>
                  Solicitação enviada com sucesso!
                </QuestionTitle>
              </ConfirmationHeaderRow>

              <ProtocolBadge>
                Protocolo: {submissionResult.protocol}
              </ProtocolBadge>

              <QuestionHint>
                Recebemos os dados do seu pedido para{' '}
                <strong>{serviceLabel}</strong> em nome de{' '}
                <strong>{formState.contact.fullName}</strong>. Nossa equipe
                entrará em contato pelo WhatsApp{' '}
                <strong>{formState.contact.whatsapp}</strong>.
              </QuestionHint>

              <ConfirmationActionRow>
                <WhatsAppConfirmAnchor
                  href={buildQuoteWhatsAppUrl(
                    formState,
                    submissionResult.protocol
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={18} />
                  <span>Enviar resumo agora no WhatsApp</span>
                </WhatsAppConfirmAnchor>

                <SecondaryActionButton
                  type="button"
                  onClick={handleStartNewQuote}
                >
                  Fazer novo orçamento
                </SecondaryActionButton>
              </ConfirmationActionRow>
            </ConfirmationPanel>
          ) : (
            <>
              {/* STEP 1: LOCATION + SERVICE LOCATION SLIDER + SERVICE TYPE */}
              {currentStep === 0 && (
                <>
                  <StepSectionBlock>
                    <QuestionTitle>Onde será realizado o serviço?</QuestionTitle>
                    <SliderTrack role="radiogroup" aria-label="Onde será realizado o serviço?">
                      <SliderThumb $index={serviceLocationIndex} />
                      {SERVICE_LOCATION_OPTIONS.map((option) => (
                        <SliderOptionButton
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={formState.serviceLocation === option.id}
                          $active={formState.serviceLocation === option.id}
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              serviceLocation: option.id,
                            }))
                          }
                        >
                          {option.label}
                        </SliderOptionButton>
                      ))}
                    </SliderTrack>
                  </StepSectionBlock>

                  <ConditionalGroupDivider>
                    <QuestionTitle>Localização do atendimento</QuestionTitle>
                    <LocationMapPicker
                      location={formState.location}
                      onChange={(nextLoc) =>
                        setFormState((prev) => ({ ...prev, location: nextLoc }))
                      }
                    />
                  </ConditionalGroupDivider>

                  <ConditionalGroupDivider>
                    <QuestionTitle>Qual serviço você precisa?</QuestionTitle>
                    <ServiceGrid role="radiogroup" aria-label="Qual serviço você precisa?">
                      {SERVICE_TYPE_OPTIONS.map((opt) => {
                        const selected = formState.serviceType === opt.id;
                        return (
                          <OptionCardButton
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            $selected={selected}
                            onClick={() => {
                              setStepError(null);
                              setFormState((prev) => ({
                                ...prev,
                                serviceType: opt.id,
                              }));
                            }}
                          >
                            <span>{opt.label}</span>
                            {selected && <Check size={16} />}
                          </OptionCardButton>
                        );
                      })}
                    </ServiceGrid>

                    {formState.serviceType === 'outro' && (
                      <FieldLabel>
                        <span>Descreva brevemente o serviço desejado</span>
                        <DarkInput
                          type="text"
                          value={formState.otherServiceDescription}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              otherServiceDescription: e.target.value,
                            }))
                          }
                          placeholder="Ex: remanejamento de tubulação, troca de dreno..."
                        />
                      </FieldLabel>
                    )}
                  </ConditionalGroupDivider>
                </>
              )}

              {/* STEP 2: EQUIPMENT INFORMATION */}
              {currentStep === 1 && (
                <>
                  <StepSectionBlock>
                    <QuestionTitle>
                      Você já possui um aparelho de ar-condicionado?
                    </QuestionTitle>
                    <ChoiceRow>
                      {[
                        { id: 'sim', label: 'Sim, já possuo' },
                        { id: 'nao', label: 'Ainda não possuo' },
                      ].map((item) => (
                        <ChoiceButton
                          key={item.id}
                          type="button"
                          $selected={formState.equipment.hasEquipment === item.id}
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              equipment: {
                                ...prev.equipment,
                                hasEquipment: item.id as 'sim' | 'nao',
                              },
                            }))
                          }
                        >
                          {item.label}
                        </ChoiceButton>
                      ))}
                    </ChoiceRow>
                  </StepSectionBlock>

                  <ConditionalGroupDivider>
                    <QuestionTitle>Qual é o tipo de equipamento?</QuestionTitle>
                    <ChoiceRow>
                      {EQUIPMENT_TYPE_OPTIONS.map((typeOption) => (
                        <ChoiceButton
                          key={typeOption}
                          type="button"
                          $selected={
                            formState.equipment.equipmentType === typeOption
                          }
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              equipment: {
                                ...prev.equipment,
                                equipmentType: typeOption as EquipmentTypeOption,
                              },
                            }))
                          }
                        >
                          {typeOption}
                        </ChoiceButton>
                      ))}
                    </ChoiceRow>
                  </ConditionalGroupDivider>

                  <TwoColFields>
                    <FieldLabel>
                      <span>Qual é a marca e o modelo? (opcional)</span>
                      <AutocompleteWrapper>
                        <DarkInput
                          ref={brandInputRef}
                          type="text"
                          role="combobox"
                          aria-autocomplete="list"
                          aria-expanded={brandMenuOpen && brandSuggestions.length > 0}
                          value={formState.equipment.brandModel}
                          onFocus={() => {
                            setBrandMenuOpen(true);
                            setBrandHighlightIndex(0);
                          }}
                          onBlur={() => {
                            window.setTimeout(() => setBrandMenuOpen(false), 140);
                          }}
                          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                            if (!brandMenuOpen || brandSuggestions.length === 0) return;
                            if (e.key === 'ArrowDown') {
                              e.preventDefault();
                              setBrandHighlightIndex((prev) =>
                                (prev + 1) % brandSuggestions.length
                              );
                            } else if (e.key === 'ArrowUp') {
                              e.preventDefault();
                              setBrandHighlightIndex((prev) =>
                                (prev - 1 + brandSuggestions.length) %
                                brandSuggestions.length
                              );
                            } else if (e.key === 'Enter') {
                              const picked = brandSuggestions[brandHighlightIndex];
                              if (picked) {
                                e.preventDefault();
                                setFormState((prev) => ({
                                  ...prev,
                                  equipment: {
                                    ...prev.equipment,
                                    brandModel: picked,
                                  },
                                }));
                                setBrandMenuOpen(false);
                              }
                            } else if (e.key === 'Escape') {
                              setBrandMenuOpen(false);
                            }
                          }}
                          onChange={(e) => {
                            setBrandMenuOpen(true);
                            setBrandHighlightIndex(0);
                            setFormState((prev) => ({
                              ...prev,
                              equipment: {
                                ...prev.equipment,
                                brandModel: e.target.value,
                              },
                            }));
                          }}
                          placeholder="Digite a marca/modelo (ex: LG Dual Inverter, Samsung, Daikin...)"
                        />

                        {brandMenuOpen && brandSuggestions.length > 0 && (
                          <AutocompleteList role="listbox" aria-label="Sugestões de marcas">
                            {brandSuggestions.map((suggestion, idx) => (
                              <li key={suggestion}>
                                <AutocompleteOptionButton
                                  type="button"
                                  role="option"
                                  aria-selected={idx === brandHighlightIndex}
                                  $highlighted={idx === brandHighlightIndex}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setFormState((prev) => ({
                                      ...prev,
                                      equipment: {
                                        ...prev.equipment,
                                        brandModel: suggestion,
                                      },
                                    }));
                                    setBrandMenuOpen(false);
                                  }}
                                >
                                  {suggestion}
                                </AutocompleteOptionButton>
                              </li>
                            ))}
                          </AutocompleteList>
                        )}
                      </AutocompleteWrapper>

                      <BrandQuickRow role="group" aria-label="Marcas rápidas">
                        {QUICK_SELECT_BRANDS.map(({ brand, label }) => {
                          const normalizedValue =
                            formState.equipment.brandModel.trim().toLowerCase();
                          const isSelected =
                            normalizedValue === brand.toLowerCase() ||
                            normalizedValue.startsWith(`${brand.toLowerCase()} `);

                          return (
                            <BrandQuickButton
                              key={brand}
                              type="button"
                              $selected={isSelected}
                              aria-label={label}
                              title={label}
                              onClick={() => {
                                const nextValue =
                                  normalizedValue === brand.toLowerCase()
                                    ? ''
                                    : `${brand} `;
                                setFormState((prev) => ({
                                  ...prev,
                                  equipment: {
                                    ...prev.equipment,
                                    brandModel: nextValue,
                                  },
                                }));
                                if (nextValue) {
                                  brandInputRef.current?.focus();
                                }
                              }}
                            >
                              <BrandEmblem brand={brand} compact />
                            </BrandQuickButton>
                          );
                        })}
                      </BrandQuickRow>
                    </FieldLabel>

                    <FieldLabel>
                      <span>Quantos aparelhos precisam de atendimento?</span>
                      <DarkInput
                        type="number"
                        min={1}
                        max={200}
                        value={formState.equipment.quantity}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            equipment: {
                              ...prev.equipment,
                              quantity: e.target.value,
                            },
                          }))
                        }
                        placeholder="1"
                      />
                    </FieldLabel>
                  </TwoColFields>

                  <StepSectionBlock>
                    <QuestionTitle>
                      Qual é a capacidade (BTUs)? (se não souber, tudo bem)
                    </QuestionTitle>
                    <ChoiceRow>
                      {BTU_SUGGESTIONS.map((btu) => (
                        <ChoiceButton
                          key={btu}
                          type="button"
                          $selected={formState.equipment.btus === btu}
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              equipment: { ...prev.equipment, btus: btu },
                            }))
                          }
                        >
                          {btu}
                        </ChoiceButton>
                      ))}
                    </ChoiceRow>
                  </StepSectionBlock>

                  <ConditionalGroupDivider>
                    <QuestionTitle>
                      Fotos do equipamento e da etiqueta de identificação (opcional)
                    </QuestionTitle>
                    <QuestionHint>
                      Se possível, envie fotos da unidade ou da etiqueta lateral —
                      isso agiliza o diagnóstico sem precisar digitar dados técnicos.
                    </QuestionHint>

                    <UploadDropZone>
                      <Upload size={18} />
                      <span>Selecionar fotos do aparelho ou etiqueta</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => void handleEquipmentPhotoUpload(e)}
                      />
                    </UploadDropZone>

                    {formState.equipment.photos.length > 0 && (
                      <MediaPreviewGrid>
                        {formState.equipment.photos.map((photo) => (
                          <MediaPreviewItem key={photo.id}>
                            <img src={photo.previewUrl} alt={photo.name} />
                            <RemoveMediaButton
                              type="button"
                              aria-label={`Remover ${photo.name}`}
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  equipment: {
                                    ...prev.equipment,
                                    photos: prev.equipment.photos.filter(
                                      (item) => item.id !== photo.id
                                    ),
                                  },
                                }))
                              }
                            >
                              <X size={13} />
                            </RemoveMediaButton>
                            <MediaFileName>{photo.name}</MediaFileName>
                          </MediaPreviewItem>
                        ))}
                      </MediaPreviewGrid>
                    )}
                  </ConditionalGroupDivider>
                </>
              )}

              {/* STEP 3: CONDITIONAL ADDITIONAL INFORMATION */}
              {currentStep === 2 && (
                <>
                  {isInstallOrProject && (
                    <StepSectionBlock>
                      <QuestionTitle>
                        Detalhes para instalação ou projeto
                      </QuestionTitle>
                      <TwoColFields>
                        <FieldLabel>
                          <span>Quantos ambientes precisam de climatização?</span>
                          <DarkInput
                            type="number"
                            min={1}
                            value={formState.additional.environmentsCount}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  environmentsCount: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: 2"
                          />
                        </FieldLabel>

                        <FieldLabel>
                          <span>Qual é a metragem aproximada (m²)?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.areaSqm}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  areaSqm: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: 25 m² (ou não sei)"
                          />
                        </FieldLabel>
                      </TwoColFields>

                      <StepSectionBlock>
                        <QuestionHint>
                          Já existe infraestrutura para instalação (tubulação/ponto elétrico)?
                        </QuestionHint>
                        <ChoiceRow>
                          {[
                            { id: 'nao_sei', label: 'Não sei' },
                            { id: 'sim', label: 'Sim, já existe' },
                            { id: 'nao', label: 'Não existe' },
                          ].map((opt) => (
                            <ChoiceButton
                              key={opt.id}
                              type="button"
                              $selected={
                                formState.additional.hasInfrastructure === opt.id
                              }
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  additional: {
                                    ...prev.additional,
                                    hasInfrastructure: opt.id as
                                      | 'sim'
                                      | 'nao'
                                      | 'nao_sei',
                                  },
                                }))
                              }
                            >
                              {opt.label}
                            </ChoiceButton>
                          ))}
                        </ChoiceRow>
                      </StepSectionBlock>

                      <StepSectionBlock>
                        <QuestionHint>
                          O equipamento já foi adquirido ou precisa ser fornecido pela empresa?
                        </QuestionHint>
                        <ChoiceRow>
                          {[
                            { id: 'ja_adquirido', label: 'Já foi adquirido' },
                            {
                              id: 'fornecido_empresa',
                              label: 'Precisa ser fornecido pela PDDuoClima',
                            },
                          ].map((opt) => (
                            <ChoiceButton
                              key={opt.id}
                              type="button"
                              $selected={
                                formState.additional.equipmentSupply === opt.id
                              }
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  additional: {
                                    ...prev.additional,
                                    equipmentSupply: opt.id as
                                      | 'ja_adquirido'
                                      | 'fornecido_empresa',
                                  },
                                }))
                              }
                            >
                              {opt.label}
                            </ChoiceButton>
                          ))}
                        </ChoiceRow>
                      </StepSectionBlock>
                    </StepSectionBlock>
                  )}

                  {isMaintenanceOrRepair && (
                    <ConditionalGroupDivider>
                      <QuestionTitle>
                        Detalhes sobre manutenção ou conserto
                      </QuestionTitle>

                      <StepSectionBlock>
                        <QuestionHint>O equipamento está funcionando?</QuestionHint>
                        <ChoiceRow>
                          {[
                            { id: 'sim', label: 'Sim, funcionando' },
                            { id: 'parcial', label: 'Funciona parcialmente' },
                            { id: 'nao', label: 'Não liga / não gela' },
                          ].map((opt) => (
                            <ChoiceButton
                              key={opt.id}
                              type="button"
                              $selected={formState.additional.isWorking === opt.id}
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  additional: {
                                    ...prev.additional,
                                    isWorking: opt.id as 'sim' | 'parcial' | 'nao',
                                  },
                                }))
                              }
                            >
                              {opt.label}
                            </ChoiceButton>
                          ))}
                        </ChoiceRow>
                      </StepSectionBlock>

                      <TwoColFields>
                        <FieldLabel>
                          <span>Qual problema apresenta?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.problemDescription}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  problemDescription: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: pingando água, barulho, código de erro..."
                          />
                        </FieldLabel>

                        <FieldLabel>
                          <span>Quando foi realizada a última manutenção?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.lastMaintenance}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  lastMaintenance: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: há 6 meses, nunca fez, não lembro"
                          />
                        </FieldLabel>
                      </TwoColFields>
                    </ConditionalGroupDivider>
                  )}

                  {isCorporate && (
                    <ConditionalGroupDivider>
                      <QuestionTitle>Informações da empresa</QuestionTitle>
                      <TwoColFields>
                        <FieldLabel>
                          <span>Qual é o nome da empresa?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.companyName}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  companyName: e.target.value,
                                },
                              }))
                            }
                            placeholder="Nome fantasia ou razão social"
                          />
                        </FieldLabel>

                        <FieldLabel>
                          <span>Qual é o segmento de atuação?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.businessSegment}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  businessSegment: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: clínica, escritório, restaurante..."
                          />
                        </FieldLabel>
                      </TwoColFields>

                      <TwoColFields>
                        <FieldLabel>
                          <span>Qual é a área total aproximada (m²)?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.corporateAreaSqm}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  corporateAreaSqm: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: 180 m²"
                          />
                        </FieldLabel>

                        <StepSectionBlock>
                          <QuestionHint>
                            Existe interesse em contrato recorrente de manutenção?
                          </QuestionHint>
                          <ChoiceRow>
                            {[
                              { id: 'sim', label: 'Sim' },
                              { id: 'nao', label: 'Não' },
                              { id: 'talvez', label: 'Quero avaliar' },
                            ].map((opt) => (
                              <ChoiceButton
                                key={opt.id}
                                type="button"
                                $selected={
                                  formState.additional.recurringContractInterest ===
                                  opt.id
                                }
                                onClick={() =>
                                  setFormState((prev) => ({
                                    ...prev,
                                    additional: {
                                      ...prev.additional,
                                      recurringContractInterest: opt.id as
                                        | 'sim'
                                        | 'nao'
                                        | 'talvez',
                                    },
                                  }))
                                }
                              >
                                {opt.label}
                              </ChoiceButton>
                            ))}
                          </ChoiceRow>
                        </StepSectionBlock>
                      </TwoColFields>
                    </ConditionalGroupDivider>
                  )}

                  {isShipping && (
                    <ConditionalGroupDivider>
                      <QuestionTitle>
                        Envio do equipamento para reparo
                      </QuestionTitle>
                      <TwoColFields>
                        <FieldLabel>
                          <span>Qual é o problema apresentado?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.shippingProblem}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  shippingProblem: e.target.value,
                                },
                              }))
                            }
                            placeholder="Descreva o defeito observado"
                          />
                        </FieldLabel>

                        <FieldLabel>
                          <span>Qual é a cidade de origem?</span>
                          <DarkInput
                            type="text"
                            value={formState.additional.originCity}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                additional: {
                                  ...prev.additional,
                                  originCity: e.target.value,
                                },
                              }))
                            }
                            placeholder="Ex: Belo Horizonte - MG"
                          />
                        </FieldLabel>
                      </TwoColFields>

                      <StepSectionBlock>
                        <QuestionHint>
                          O equipamento pode ser transportado até a empresa?
                        </QuestionHint>
                        <ChoiceRow>
                          {[
                            { id: 'sim', label: 'Sim, posso levar/enviar' },
                            { id: 'nao', label: 'Preciso de retirada' },
                          ].map((opt) => (
                            <ChoiceButton
                              key={opt.id}
                              type="button"
                              $selected={
                                formState.additional.canTransportToCompany ===
                                opt.id
                              }
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  additional: {
                                    ...prev.additional,
                                    canTransportToCompany: opt.id as 'sim' | 'nao',
                                  },
                                }))
                              }
                            >
                              {opt.label}
                            </ChoiceButton>
                          ))}
                        </ChoiceRow>
                      </StepSectionBlock>
                    </ConditionalGroupDivider>
                  )}

                  <ConditionalGroupDivider>
                    <FieldLabel>
                      <span>Descrição adicional ou observações (opcional)</span>
                      <DarkTextArea
                        value={formState.additional.extraNotes}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            additional: {
                              ...prev.additional,
                              extraNotes: e.target.value,
                            },
                          }))
                        }
                        placeholder="Altura da parede, acesso ao local, horário do condomínio ou outros detalhes úteis"
                      />
                    </FieldLabel>

                    <UploadDropZone>
                      <Upload size={18} />
                      <span>
                        Anexar fotos ou vídeo curto do local/problema (opcional)
                      </span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        onChange={(e) => void handleExtraMediaUpload(e)}
                      />
                    </UploadDropZone>

                    {formState.additional.extraMedia.length > 0 && (
                      <MediaPreviewGrid>
                        {formState.additional.extraMedia.map((media) => (
                          <MediaPreviewItem key={media.id}>
                            {media.kind === 'video' ? (
                              <video src={media.previewUrl} muted />
                            ) : (
                              <img src={media.previewUrl} alt={media.name} />
                            )}
                            <RemoveMediaButton
                              type="button"
                              aria-label={`Remover ${media.name}`}
                              onClick={() => {
                                if (
                                  media.kind === 'video' &&
                                  media.previewUrl.startsWith('blob:')
                                ) {
                                  URL.revokeObjectURL(media.previewUrl);
                                }
                                setFormState((prev) => ({
                                  ...prev,
                                  additional: {
                                    ...prev.additional,
                                    extraMedia:
                                      prev.additional.extraMedia.filter(
                                        (item) => item.id !== media.id
                                      ),
                                  },
                                }));
                              }}
                            >
                              <X size={13} />
                            </RemoveMediaButton>
                            <MediaFileName>{media.name}</MediaFileName>
                          </MediaPreviewItem>
                        ))}
                      </MediaPreviewGrid>
                    )}
                  </ConditionalGroupDivider>
                </>
              )}

              {/* STEP 4: CONTACT INFORMATION */}
              {currentStep === 3 && (
                <>
                  <StepSectionBlock>
                    <QuestionTitle>Seus dados para contato</QuestionTitle>
                    <TwoColFields>
                      <FieldLabel>
                        <span>Nome completo *</span>
                        <DarkInput
                          type="text"
                          value={formState.contact.fullName}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                fullName: e.target.value,
                              },
                            }))
                          }
                          placeholder="Seu nome completo"
                          required
                        />
                      </FieldLabel>

                      <FieldLabel>
                        <span>WhatsApp *</span>
                        <DarkInput
                          type="tel"
                          value={formState.contact.whatsapp}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                whatsapp: formatPhoneBr(e.target.value),
                              },
                            }))
                          }
                          placeholder="(31) 99999-9999"
                          required
                        />
                      </FieldLabel>
                    </TwoColFields>

                    <TwoColFields>
                      <FieldLabel>
                        <span>E-mail (opcional)</span>
                        <DarkInput
                          type="email"
                          value={formState.contact.email}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                email: e.target.value,
                              },
                            }))
                          }
                          placeholder="voce@email.com"
                        />
                      </FieldLabel>

                      <FieldLabel>
                        <span>Melhor horário para contato</span>
                        <DarkSelect
                          value={formState.contact.bestContactTime}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                bestContactTime: e.target.value,
                              },
                            }))
                          }
                        >
                          <option value="">Qualquer horário comercial</option>
                          <option value="Manhã (08h às 12h)">
                            Manhã (08h às 12h)
                          </option>
                          <option value="Tarde (12h às 18h)">
                            Tarde (12h às 18h)
                          </option>
                          <option value="Após as 18h">Após as 18h</option>
                        </DarkSelect>
                      </FieldLabel>
                    </TwoColFields>
                  </StepSectionBlock>

                  <ConditionalGroupDivider>
                    <QuestionTitle>
                      Quando pretende realizar o serviço?
                    </QuestionTitle>
                    <ChoiceRow>
                      {DESIRED_TIMING_OPTIONS.map((timing) => (
                        <ChoiceButton
                          key={timing}
                          type="button"
                          $selected={formState.contact.desiredTiming === timing}
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                desiredTiming: timing,
                              },
                            }))
                          }
                        >
                          {timing}
                        </ChoiceButton>
                      ))}
                    </ChoiceRow>
                  </ConditionalGroupDivider>
                </>
              )}

              {/* STEP 5: SUMMARY & SUBMISSION */}
              {currentStep === 4 && (
                <SummaryGrid>
                  <QuestionTitle>
                    Confira os dados antes de solicitar seu orçamento
                  </QuestionTitle>

                  <SummaryBlock>
                    <SummaryBlockHeader>
                      <SummaryBlockTitle>1. Local e Serviço</SummaryBlockTitle>
                      <EditStepButton
                        type="button"
                        onClick={() => goToStep(0)}
                      >
                        <Edit3 size={13} />
                        <span>Editar</span>
                      </EditStepButton>
                    </SummaryBlockHeader>
                    <SummaryLine>
                      <span>Onde será realizado: </span>
                      {serviceLocationLabel}
                    </SummaryLine>
                    <SummaryLine>
                      <span>Serviço: </span>
                      {serviceLabel}
                      {formState.serviceType === 'outro' &&
                      formState.otherServiceDescription
                        ? ` — ${formState.otherServiceDescription}`
                        : ''}
                    </SummaryLine>
                    <SummaryLine>
                      <span>Endereço / CEP: </span>
                      {formState.location.formattedAddress ||
                        formState.location.searchQuery ||
                        'Não informado'}
                    </SummaryLine>
                  </SummaryBlock>

                  <SummaryBlock>
                    <SummaryBlockHeader>
                      <SummaryBlockTitle>2. Equipamento</SummaryBlockTitle>
                      <EditStepButton
                        type="button"
                        onClick={() => goToStep(1)}
                      >
                        <Edit3 size={13} />
                        <span>Editar</span>
                      </EditStepButton>
                    </SummaryBlockHeader>
                    <SummaryLine>
                      <span>Já possui aparelho: </span>
                      {formState.equipment.hasEquipment === 'sim'
                        ? 'Sim'
                        : formState.equipment.hasEquipment === 'nao'
                          ? 'Não'
                          : 'Não informado'}
                    </SummaryLine>
                    <SummaryLine>
                      <span>Tipo / Capacidade / Qtd: </span>
                      {formState.equipment.equipmentType || 'Não informado'} ·{' '}
                      {formState.equipment.btus || 'BTUs não informados'} ·{' '}
                      {formState.equipment.quantity || '1'} un.
                    </SummaryLine>
                    {formState.equipment.brandModel && (
                      <SummaryLine>
                        <span>Marca/Modelo: </span>
                        {formState.equipment.brandModel}
                      </SummaryLine>
                    )}
                    {formState.equipment.photos.length > 0 && (
                      <SummaryLine>
                        <span>Fotos anexadas: </span>
                        {formState.equipment.photos.length} arquivo(s)
                      </SummaryLine>
                    )}
                  </SummaryBlock>

                  <SummaryBlock>
                    <SummaryBlockHeader>
                      <SummaryBlockTitle>3. Detalhes Adicionais</SummaryBlockTitle>
                      <EditStepButton
                        type="button"
                        onClick={() => goToStep(2)}
                      >
                        <Edit3 size={13} />
                        <span>Editar</span>
                      </EditStepButton>
                    </SummaryBlockHeader>
                    {isCorporate && formState.additional.companyName && (
                      <SummaryLine>
                        <span>Empresa: </span>
                        {formState.additional.companyName}
                      </SummaryLine>
                    )}
                    {isInstallOrProject &&
                      formState.additional.environmentsCount && (
                        <SummaryLine>
                          <span>Ambientes / Área: </span>
                          {formState.additional.environmentsCount} amb. ·{' '}
                          {formState.additional.areaSqm || 'm² não informado'}
                        </SummaryLine>
                      )}
                    {isMaintenanceOrRepair &&
                      formState.additional.problemDescription && (
                        <SummaryLine>
                          <span>Problema informado: </span>
                          {formState.additional.problemDescription}
                        </SummaryLine>
                      )}
                    {isShipping && formState.additional.originCity && (
                      <SummaryLine>
                        <span>Cidade de origem: </span>
                        {formState.additional.originCity}
                      </SummaryLine>
                    )}
                    <SummaryLine>
                      <span>Observações / Anexos: </span>
                      {formState.additional.extraNotes || 'Nenhuma observação'}
                      {formState.additional.extraMedia.length > 0
                        ? ` (${formState.additional.extraMedia.length} mídia(s))`
                        : ''}
                    </SummaryLine>
                  </SummaryBlock>

                  <SummaryBlock>
                    <SummaryBlockHeader>
                      <SummaryBlockTitle>4. Contato</SummaryBlockTitle>
                      <EditStepButton
                        type="button"
                        onClick={() => goToStep(3)}
                      >
                        <Edit3 size={13} />
                        <span>Editar</span>
                      </EditStepButton>
                    </SummaryBlockHeader>
                    <SummaryLine>
                      <span>Nome: </span>
                      {formState.contact.fullName}
                    </SummaryLine>
                    <SummaryLine>
                      <span>WhatsApp: </span>
                      {formState.contact.whatsapp}
                      {formState.contact.email
                        ? ` · ${formState.contact.email}`
                        : ''}
                    </SummaryLine>
                    <SummaryLine>
                      <span>Prazo / Horário: </span>
                      {formState.contact.desiredTiming || 'A combinar'} ·{' '}
                      {formState.contact.bestContactTime || 'Horário comercial'}
                    </SummaryLine>
                  </SummaryBlock>
                </SummaryGrid>
              )}

              {stepError && (
                <FormErrorBanner role="alert">{stepError}</FormErrorBanner>
              )}

              <FormFooterNav>
                {currentStep > 0 ? (
                  <SecondaryActionButton
                    type="button"
                    onClick={() => goToStep(currentStep - 1)}
                  >
                    <ArrowLeft size={16} />
                    <span>Voltar</span>
                  </SecondaryActionButton>
                ) : (
                  <SecondaryActionButton
                    type="button"
                    onClick={() => scrollToSection('hero')}
                  >
                    <ArrowUp size={16} />
                    <span>Voltar ao topo</span>
                  </SecondaryActionButton>
                )}

                {currentStep < STEP_LABELS.length - 1 ? (
                  <PrimaryActionButton
                    type="button"
                    onClick={validateAndAdvance}
                  >
                    <span>Continuar</span>
                    <ArrowRight size={17} />
                  </PrimaryActionButton>
                ) : (
                  <PrimaryActionButton
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSubmitQuote()}
                  >
                    <span>
                      {submitting ? 'Enviando...' : 'Solicitar orçamento'}
                    </span>
                    <Check size={17} />
                  </PrimaryActionButton>
                )}
              </FormFooterNav>
            </>
          )}
        </QuoteFormCard>
      </QuoteContainer>
    </QuoteWrapper>
  );
}

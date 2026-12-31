import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
  type MapMouseEvent,
} from '@vis.gl/react-google-maps';
import { Minimize2, MapPin, Search } from 'lucide-react';
import {
  extractCepDigits,
  geocodeAddressProxy,
  lookupBrazilianCep,
  reverseGeocodeProxy,
} from '../scripts/quoteService';
import type { QuoteLocationState } from '../types/quote';
import {
  InputIconSlot,
  LocationInput,
  LocationInputRow,
  LocationWrapper,
  MapCardShell,
  MapMinimizeOverlayButton,
  MapNoticeBanner,
  MapViewportContainer,
  MinimizedClickShield,
  SearchAddressButton,
  SearchInputWrapper,
  StatusMetaLine,
} from './LocationMapPicker.styles';

interface LocationMapPickerProps {
  location: QuoteLocationState;
  onChange: (next: QuoteLocationState) => void;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
  | string
  | undefined;

function MapCameraSync({ lat, lng, expanded }: { lat: number; lng: number; expanded: boolean }) {
  const map = useMap();
  const prevRef = useRef<{ lat: number; lng: number }>({ lat, lng });

  useEffect(() => {
    if (!map) return;
    if (
      Math.abs(prevRef.current.lat - lat) > 0.00001 ||
      Math.abs(prevRef.current.lng - lng) > 0.00001
    ) {
      map.panTo({ lat, lng });
      if (expanded && (map.getZoom() ?? 12) < 15) {
        map.setZoom(15);
      }
      prevRef.current = { lat, lng };
    }
  }, [map, lat, lng, expanded]);

  return null;
}

function MapStatusWatcher({
  onReady,
  onUnavailable,
}: {
  onReady: () => void;
  onUnavailable: () => void;
}) {
  const status = useApiLoadingStatus();

  useEffect(() => {
    if (
      status === APILoadingStatus.FAILED ||
      status === APILoadingStatus.AUTH_FAILURE
    ) {
      onUnavailable();
    } else if (status === APILoadingStatus.LOADED) {
      onReady();
    }
  }, [status, onReady, onUnavailable]);

  return null;
}

export function LocationMapPicker({
  location,
  onChange,
}: LocationMapPickerProps) {
  const [expanded, setExpanded] = useState(false);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState<boolean>(!MAPS_API_KEY);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const lastCepLookedUpRef = useRef<string>('');
  const locationRef = useRef(location);
  locationRef.current = location;
  const mapUnavailableRef = useRef(mapUnavailable);
  mapUnavailableRef.current = mapUnavailable;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  const markMapUnavailable = useCallback(() => {
    mapUnavailableRef.current = true;
    setMapUnavailable(true);
    setMapReady(false);
    setExpanded(false);
  }, []);

  const markMapReady = useCallback(() => {
    if (mapUnavailableRef.current) return;
    if (mapContainerRef.current?.querySelector('.gm-err-container')) {
      markMapUnavailable();
      return;
    }
    setMapReady(true);
  }, [markMapUnavailable]);

  useEffect(() => {
    const handleMapsFailure = () => markMapUnavailable();
    window.addEventListener('gmp-quota-exceeded', handleMapsFailure);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleMapsFailure);
  }, [markMapUnavailable]);

  useEffect(() => {
    if (mapUnavailable || !MAPS_API_KEY) return;
    const container = mapContainerRef.current;
    if (!container) return;

    if (container.querySelector('.gm-err-container')) {
      markMapUnavailable();
      return;
    }

    const observer = new MutationObserver(() => {
      if (container.querySelector('.gm-err-container')) {
        markMapUnavailable();
      }
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [mapUnavailable, markMapUnavailable]);

  const handleQueryChange = (rawValue: string) => {
    const digits = extractCepDigits(rawValue);
    onChange({
      ...location,
      searchQuery: rawValue,
      cep: digits.length === 8 ? digits : location.cep,
    });

    if (
      digits.length === 8 &&
      digits !== lastCepLookedUpRef.current &&
      /^\d{5}-?\d{3}$/.test(rawValue.trim())
    ) {
      lastCepLookedUpRef.current = digits;
      void runCepLookup(digits);
    }
  };

  const runCepLookup = async (cepDigits: string) => {
    setLoadingLookup(true);
    setStatusMessage('Consultando CEP...');
    try {
      const cepResult = await lookupBrazilianCep(cepDigits);
      if (!cepResult) {
        setStatusMessage('CEP não encontrado. Você pode digitar o endereço completo.');
        setLoadingLookup(false);
        return;
      }

      const geo = await geocodeAddressProxy(cepResult.formatted);
      const current = locationRef.current;
      onChange({
        ...current,
        cep: cepResult.cep,
        street: cepResult.street,
        neighborhood: cepResult.neighborhood,
        city: cepResult.city,
        state: cepResult.state,
        formattedAddress: cepResult.formatted,
        searchQuery: cepResult.formatted,
        lat: geo?.lat ?? current.lat,
        lng: geo?.lng ?? current.lng,
        mapConfirmed: Boolean(geo),
      });
      setStatusMessage(
        geo
          ? 'CEP localizado e marcado no mapa.'
          : 'Endereço preenchido pelo CEP.'
      );
    } catch {
      setStatusMessage('Não foi possível consultar o CEP agora.');
    } finally {
      setLoadingLookup(false);
    }
  };

  const handleSearchAddress = async () => {
    const query = location.searchQuery.trim();
    if (!query) return;

    const cepDigits = extractCepDigits(query);
    if (cepDigits.length === 8 && /^\d{5}-?\d{3}$/.test(query)) {
      lastCepLookedUpRef.current = cepDigits;
      await runCepLookup(cepDigits);
      return;
    }

    if (mapUnavailable) {
      setStatusMessage(
        'Endereço registrado. Para preenchimento automático, informe um CEP de 8 dígitos.'
      );
      return;
    }

    setLoadingLookup(true);
    setStatusMessage('Buscando endereço no mapa...');
    try {
      const geo = await geocodeAddressProxy(query);
      if (!geo) {
        setStatusMessage(
          mapUnavailableRef.current
            ? 'Endereço registrado. Para preenchimento automático, informe um CEP de 8 dígitos.'
            : 'Endereço não localizado automaticamente. Expanda o mapa para marcar o ponto.'
        );
        return;
      }

      const current = locationRef.current;
      onChange({
        ...current,
        formattedAddress: geo.formattedAddress,
        searchQuery: geo.formattedAddress,
        lat: geo.lat,
        lng: geo.lng,
        mapConfirmed: true,
      });
      setStatusMessage('Localização sincronizada com o mapa.');
    } finally {
      setLoadingLookup(false);
    }
  };

  const syncFromCoordinates = async (lat: number, lng: number) => {
    const current = locationRef.current;
    onChange({
      ...current,
      lat,
      lng,
      mapConfirmed: true,
    });

    setLoadingLookup(true);
    setStatusMessage('Atualizando endereço pelo marcador...');
    try {
      const formatted = await reverseGeocodeProxy(lat, lng);
      if (formatted) {
        const latest = locationRef.current;
        onChange({
          ...latest,
          lat,
          lng,
          formattedAddress: formatted,
          searchQuery: formatted,
          mapConfirmed: true,
        });
        setStatusMessage(null);
      } else {
        setStatusMessage(null);
      }
    } finally {
      setLoadingLookup(false);
    }
  };

  const handleMapClick = (event: MapMouseEvent) => {
    if (mapUnavailableRef.current) return;
    if (!expanded) {
      setExpanded(true);
      return;
    }
    const latLng = event.detail.latLng;
    if (!latLng) return;
    void syncFromCoordinates(latLng.lat, latLng.lng);
  };

  const handleMarkerDragEnd = (
    event: Parameters<NonNullable<ComponentProps<typeof AdvancedMarker>['onDragEnd']>>[0]
  ) => {
    const lat = event.latLng?.lat();
    const lng = event.latLng?.lng();
    if (typeof lat === 'number' && typeof lng === 'number') {
      void syncFromCoordinates(lat, lng);
    }
  };

  return (
    <LocationWrapper>
      <LocationInputRow>
        <SearchInputWrapper>
          <InputIconSlot aria-hidden="true">
            <MapPin size={18} />
          </InputIconSlot>
          <LocationInput
            type="text"
            value={location.searchQuery}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleSearchAddress();
              }
            }}
            placeholder="Endereço ou CEP (ex: 30130-000)"
            aria-label="Endereço, bairro, cidade ou CEP"
          />
        </SearchInputWrapper>

        <SearchAddressButton
          type="button"
          onClick={() => void handleSearchAddress()}
          disabled={loadingLookup || !location.searchQuery.trim()}
        >
          <Search size={16} />
          <span>{loadingLookup ? 'Buscando...' : 'Localizar'}</span>
        </SearchAddressButton>
      </LocationInputRow>

      <StatusMetaLine>
        <span>
          {statusMessage ||
            (mapUnavailable
              ? 'Digite um CEP de 8 dígitos para preencher automaticamente ou informe seu endereço.'
              : 'Digite um CEP de 8 dígitos para preencher automaticamente ou marque no mapa.')}
        </span>
      </StatusMetaLine>

      {!mapUnavailable && MAPS_API_KEY ? (
        <MapCardShell>
          <MapViewportContainer ref={mapContainerRef} $expanded={expanded}>
            {expanded && (
              <MapMinimizeOverlayButton
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Minimizar mapa"
              >
                <Minimize2 size={14} />
                <span>Minimizar mapa</span>
              </MapMinimizeOverlayButton>
            )}

            {mapReady && !expanded && (
              <MinimizedClickShield
                type="button"
                onClick={() => {
                  if (!mapUnavailableRef.current) setExpanded(true);
                }}
                aria-label="Expandir mapa para selecionar localização"
              >
                Clique para expandir o mapa e selecionar sua localização
              </MinimizedClickShield>
            )}

            <APIProvider
              apiKey={MAPS_API_KEY}
              language="pt-BR"
              region="BR"
              libraries={['marker']}
              onError={markMapUnavailable}
            >
              <MapStatusWatcher
                onReady={markMapReady}
                onUnavailable={markMapUnavailable}
              />
              <GoogleMap
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={{ lat: location.lat, lng: location.lng }}
                defaultZoom={expanded ? 15 : 13}
                gestureHandling={expanded ? 'greedy' : 'cooperative'}
                disableDefaultUI={!expanded}
                onClick={handleMapClick}
                style={{ width: '100%', height: '100%' }}
              >
                <MapCameraSync
                  lat={location.lat}
                  lng={location.lng}
                  expanded={expanded}
                />
                <AdvancedMarker
                  position={{ lat: location.lat, lng: location.lng }}
                  draggable={expanded}
                  onDragEnd={handleMarkerDragEnd}
                  title="Local do atendimento"
                >
                  <Pin
                    background="#0284C7"
                    borderColor="#075985"
                    glyphColor="#FFFFFF"
                  />
                </AdvancedMarker>
              </GoogleMap>
            </APIProvider>
          </MapViewportContainer>
        </MapCardShell>
      ) : (
        <MapNoticeBanner role="status">
          <MapPin size={16} aria-hidden="true" />
          <span>
            Seleção por mapa indisponível no momento. Informe seu CEP ou endereço
            acima normalmente.
          </span>
        </MapNoticeBanner>
      )}
    </LocationWrapper>
  );
}

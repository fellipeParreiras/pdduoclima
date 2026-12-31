import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const QUOTES_FILE = path.join(DATA_DIR, 'quotes.json');

function getMapsApiKey(): string {
  return (
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    ''
  );
}

interface StoredQuoteRecord {
  protocol: string;
  receivedAt: string;
  payload: Record<string, unknown>;
}

function saveQuoteRecord(record: StoredQuoteRecord): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  let existing: StoredQuoteRecord[] = [];
  if (fs.existsSync(QUOTES_FILE)) {
    try {
      const raw = fs.readFileSync(QUOTES_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch {
      existing = [];
    }
  }

  existing.push(record);
  fs.writeFileSync(QUOTES_FILE, JSON.stringify(existing, null, 2), 'utf-8');
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Server-side proxy for Google Maps Geocoding API v4 (avoids browser CORS block)
  app.get('/api/geocode', async (req: Request, res: Response) => {
    const address = String(req.query.address ?? '').trim();
    if (!address || address.length > 300) {
      res.status(400).json({ error: 'Invalid address parameter' });
      return;
    }

    const apiKey = getMapsApiKey();
    if (!apiKey) {
      res.status(503).json({ error: 'Maps API key not configured' });
      return;
    }

    try {
      const encodedAddress = encodeURIComponent(address);
      const url = new URL(
        `https://geocode.googleapis.com/v4/geocode/address/${encodedAddress}`
      );
      url.searchParams.set('languageCode', 'pt-BR');
      url.searchParams.set('regionCode', 'BR');

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'results.placeId,results.location,results.formattedAddress,results.addressComponents',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
      });

      if (response.status === 429) {
        res.status(429).json({
          error: { status: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded' },
        });
        return;
      }

      if (!response.ok) {
        res.status(response.status).json({ error: 'Geocoding request failed' });
        return;
      }

      const data = await response.json();
      res.json(data);
    } catch {
      res.status(502).json({ error: 'Failed to contact geocoding service' });
    }
  });

  app.get('/api/reverse-geocode', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      res.status(400).json({ error: 'Invalid coordinates' });
      return;
    }

    const apiKey = getMapsApiKey();
    if (!apiKey) {
      res.status(503).json({ error: 'Maps API key not configured' });
      return;
    }

    try {
      const url = new URL(
        'https://geocode.googleapis.com/v4/geocode/location'
      );
      url.searchParams.set('location.latitude', String(lat));
      url.searchParams.set('location.longitude', String(lng));
      url.searchParams.set('languageCode', 'pt-BR');
      url.searchParams.set('regionCode', 'BR');

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'results.placeId,results.formattedAddress,results.addressComponents',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
      });

      if (response.status === 429) {
        res.status(429).json({
          error: { status: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded' },
        });
        return;
      }

      if (!response.ok) {
        res
          .status(response.status)
          .json({ error: 'Reverse geocoding request failed' });
        return;
      }

      const data = await response.json();
      res.json(data);
    } catch {
      res
        .status(502)
        .json({ error: 'Failed to contact reverse geocoding service' });
    }
  });

  app.post('/api/quotes', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Dados do orçamento inválidos.' });
      return;
    }

    const contact = body.contact as Record<string, unknown> | undefined;
    const fullName =
      typeof contact?.fullName === 'string' ? contact.fullName.trim() : '';
    const whatsapp =
      typeof contact?.whatsapp === 'string' ? contact.whatsapp.trim() : '';
    const serviceType =
      typeof body.serviceType === 'string' ? body.serviceType.trim() : '';
    const serviceLocation =
      typeof body.serviceLocation === 'string'
        ? body.serviceLocation.trim()
        : '';

    if (fullName.length < 2 || whatsapp.replace(/\D/g, '').length < 10) {
      res.status(400).json({
        error: 'Informe seu nome completo e um número de WhatsApp válido.',
      });
      return;
    }

    if (!serviceType || !serviceLocation) {
      res.status(400).json({
        error: 'Selecione o local e o tipo de serviço desejado.',
      });
      return;
    }

    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const protocol = `PD-${new Date().getFullYear()}-${randomCode}`;
    const receivedAt = new Date().toISOString();

    saveQuoteRecord({
      protocol,
      receivedAt,
      payload: body,
    });

    res.status(201).json({
      ok: true,
      protocol,
      receivedAt,
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PD DuoClima server listening on port ${PORT}`);
  });
}

startServer();

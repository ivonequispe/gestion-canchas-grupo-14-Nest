import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { mkdir, rm, writeFile } from 'fs/promises';
import { dirname, join, resolve, sep } from 'path';
import { EXTENSIONES_IMAGEN } from './cancha-imagen.util';

/**
 * Guarda las fotos de las canchas en disco (UPLOADS_DIR) y las expone en
 * {PUBLIC_URL}/uploads/canchas/{codCancha}/{uuid}.{ext}.
 * Para producción puedes reemplazar esta clase por una que use S3, Supabase, etc.
 * manteniendo los mismos métodos (subir / borrarPorUrl).
 */
@Injectable()
export class CanchaImagenStorageService {
  private readonly logger = new Logger(CanchaImagenStorageService.name);
  private readonly raiz: string;
  private readonly publicUrl: string;
  private static readonly MARCADOR = '/uploads/canchas/';

  constructor(private readonly config: ConfigService) {
    this.raiz = resolve(this.config.get<string>('UPLOADS_DIR')?.trim() || 'uploads');
    this.publicUrl = (
      this.config.get<string>('PUBLIC_URL')?.trim() ||
      `http://localhost:${this.config.get<string>('PORT') ?? 3000}`
    ).replace(/\/+$/, '');
  }

  get directorioRaiz(): string {
    return this.raiz;
  }

  async subir(codCancha: number, archivo: Express.Multer.File): Promise<string> {
    const extension = EXTENSIONES_IMAGEN[archivo.mimetype];
    const relativa = `canchas/${codCancha}/${randomUUID()}${extension}`;
    const destino = join(this.raiz, relativa);
    try {
      await mkdir(dirname(destino), { recursive: true });
      await writeFile(destino, archivo.buffer);
    } catch (error) {
      this.logger.error(`No se pudo guardar ${destino}: ${(error as Error).message}`);
      throw new ServiceUnavailableException('No se pudo guardar la imagen de la cancha.');
    }
    return `${this.publicUrl}/uploads/${relativa}`;
  }

  async borrarPorUrl(imagenUrl?: string | null): Promise<void> {
    if (!imagenUrl) return;
    const indice = imagenUrl.indexOf(CanchaImagenStorageService.MARCADOR);
    if (indice < 0) return;

    const relativa = decodeURIComponent(
      imagenUrl.slice(indice + '/uploads/'.length).split('?')[0],
    );
    const destino = resolve(this.raiz, relativa);
    // Evita salir de la carpeta de subidas (path traversal)
    if (!destino.startsWith(this.raiz + sep)) return;

    try {
      await rm(destino, { force: true });
    } catch (error) {
      this.logger.warn(`No se pudo borrar ${destino}: ${(error as Error).message}`);
    }
  }
}

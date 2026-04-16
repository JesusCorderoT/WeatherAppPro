import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  /**
   * Tiempo de vida útil para los registros en caché (1 hora).
   * Determina cuándo los datos recuperados se consideran obsoletos.
   */
  private readonly CACHE_EXPIRATION = 60 * 60 * 1000;

  constructor() {}

  /**
   * Guarda un elemento en localStorage con marca de tiempo.
   */
  set(key: string, data: any): void {
    const item = {
      timestamp: new Date().getTime(),
      data
    };
    localStorage.setItem(key, JSON.stringify(item));
  }

  /**
   * Recupera un elemento si existe y no ha expirado.
   */
  get(key: string): any | null {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;

    try {
      const item = JSON.parse(itemStr);
      const isExpired = new Date().getTime() - item.timestamp > this.CACHE_EXPIRATION;
      
      if (isExpired) {
        this.remove(key);
        return null;
      }
      return item.data;
    } catch {
      this.remove(key);
      return null;
    }
  }

  /**
   * Elimina un elemento por clave.
   */
  remove(key: string): void {
    localStorage.removeItem(key);
  }

  /**
   * Limpia toda la caché (para el botón de limpiar caché)
   */
  clear(): void {
    localStorage.clear();
  }
}

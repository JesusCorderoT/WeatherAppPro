import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin, BehaviorSubject, Subject } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CacheService } from '../../core/services/cache.service';
import { GeocodingResponse, WeatherResponse, CityWeather } from '../models/weather.model';
import DOMPurify from 'dompurify';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly CACHE_PREFIX = 'weather_';
  private citiesSubject = new BehaviorSubject<CityWeather[]>([]);
  public cities$ = this.citiesSubject.asObservable();
  
  private searchSubject = new Subject<string[]>();

  constructor(
    private http: HttpClient,
    private cacheService: CacheService
  ) {
    this.setupSearchFlow();
  }

  /**
   * Resets and triggers a search for multiple cities.
   */
  loadCities(cityNames: string[]): void {
    const sanitizedNames = cityNames.map(city => DOMPurify.sanitize(city.trim()));
    this.searchSubject.next(sanitizedNames);
  }

  /**
   * Agrega una ciudad a la lista actual de ciudades cargadas.
   */
  addCity(cityName: string): void {
    const currentList = this.citiesSubject.value.map(c => c.name);
    /** Validación de unicidad ignorando variaciones de mayúsculas y minúsculas. */
    const exists = currentList.find(c => c.toLowerCase() === cityName.toLowerCase());
    if (!exists) {
      this.loadCities([...currentList, cityName]);
    }
  }

  /**
   * Refresco forzado limpiando caché.
   */
  clearCacheAndReload() {
    this.cacheService.clear();
    const currentList = this.citiesSubject.value.map(c => c.name);
    if (currentList.length > 0) {
      this.loadCities(currentList);
    }
  }

  /**
   * Configura el flujo reactivo principal manejando race conditions
   * con switchMap y llamadas paralelas con forkJoin.
   */
  private setupSearchFlow(): void {
    this.searchSubject.pipe(
      switchMap(cityNames => {
        if (cityNames.length === 0) {
          return of([]);
        }
        
        /** Orquestación concurrente de resoluciones de ciudades bajo el modelo de suscripción paralela. */
        const requests = cityNames.map(city => this.fetchCityData(city));
        return forkJoin(requests);
      })
    ).subscribe(results => {
      /** Purga las respuestas nulas originadas por fallos asilados de red manipulados en instancias catchError previas. */
      const validResults = results.filter((r): r is CityWeather => r !== null);
      this.citiesSubject.next(validResults);
    });
  }

  /**
   * Lógica interna: City -> Geocoding -> Weather Forecast, con Cache y catchError.
   */
  private fetchCityData(cityName: string): Observable<CityWeather | null> {
    const cacheKey = `${this.CACHE_PREFIX}${cityName.toLowerCase()}`;
    const cachedData = this.cacheService.get(cacheKey);

    if (cachedData) {
      return of(cachedData);
    }

    const geoUrl = `${environment.geocodingApiUrl}/search?name=${cityName}&count=1`;
    
    return this.http.get<GeocodingResponse>(geoUrl).pipe(
      map(geoResponse => {
        if (!geoResponse.results || geoResponse.results.length === 0) {
          throw new Error(`Ciudad no encontrada: ${cityName}`);
        }
        return geoResponse.results[0];
      }),
      switchMap(geoResult => {
        const weatherUrl = `${environment.weatherApiUrl}/forecast?latitude=${geoResult.latitude}&longitude=${geoResult.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m&forecast_days=1`;
        
        return this.http.get<WeatherResponse>(weatherUrl).pipe(
          map(weatherResponse => {
            /** Transforma el flujo horario general en una subsección acotada a las próximas variables cronológicas inmediatas. */
            const currentHourIndex = new Date().getHours();
            
            /** Define una ventana de tolerancia de observación de seis etapas retrospectivas. */
            const startIndex = Math.max(0, currentHourIndex - 5); 
            const endIndex = currentHourIndex + 1;
            
            const times = weatherResponse.hourly.time.slice(startIndex, endIndex).map(t => new Date(t).getHours() + 'h');
            const temps = weatherResponse.hourly.temperature_2m.slice(startIndex, endIndex);

            const cityWeather: CityWeather = {
              name: cityName,
              latitude: geoResult.latitude,
              longitude: geoResult.longitude,
              temperature: weatherResponse.current.temperature_2m,
              humidity: weatherResponse.current.relative_humidity_2m,
              windSpeed: weatherResponse.current.wind_speed_10m,
              weatherCode: weatherResponse.current.weather_code,
              metrics: {
                time: times,
                temperatures: temps
              }
            };
            return cityWeather;
          })
        );
      }),
      tap(cityWeather => {
        /** Consolidación de respuesta local validada en base documental del navegador (localStorage). */
        this.cacheService.set(cacheKey, cityWeather);
      }),
      catchError(error => {
        console.error(`Error procesando ciudad ${cityName}`, error);
        /** Inyección de estructura parcial resiliente para mitigar inestabilidad e informar a UI de intermitencias perimetrales. */
        return of({
          name: cityName,
          latitude: 0,
          longitude: 0,
          temperature: 0,
          humidity: 0,
          windSpeed: 0,
          weatherCode: 0,
          hasError: true
        } as CityWeather);
      })
    );
  }

}

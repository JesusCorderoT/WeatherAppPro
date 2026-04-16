import { Component, OnInit, OnDestroy, HostListener, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';

import { WeatherService } from '../../services/weather.service';
import { CityWeather } from '../../models/weather.model';
import { CityCardComponent } from '../city-card/city-card.component';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-weather-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective, CityCardComponent],
  templateUrl: './weather-dashboard.component.html',
  styleUrls: ['./weather-dashboard.component.scss']
})
export class WeatherDashboardComponent implements OnInit, OnDestroy {
  cities: CityWeather[] = [];
  selectedCity: CityWeather | null = null;
  scale: 'C' | 'F' = 'C';
  
  /** Estado del componente para controlar el flujo de inserción de ciudades. */
  isAddingCity = false;
  newCityName = '';
  @ViewChild('newCityInput') newCityInput!: ElementRef;

  /** Objeto de configuración principal de la instancia de Chart.js. */
  public lineChartData: ChartConfiguration<'line'>['data'] = {
    datasets: [],
    labels: []
  };
  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    elements: {
      line: {
        tension: 0.4, // Curva suave
        borderColor: '#82a9db',
        borderWidth: 3
      },
      point: {
        radius: 4,
        backgroundColor: '#fff',
        borderColor: '#82a9db',
        borderWidth: 2
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#a0a0a0' }
      },
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#a0a0a0' }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index',
        intersect: false,
      }
    }
  };

  private destroy$ = new Subject<void>();

  constructor(
    private weatherService: WeatherService,
    private elementRef: ElementRef
  ) {}

  ngOnInit() {
    this.weatherService.cities$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.cities = data;
        
        /**
         * Lógica de enfoque inicial:
         * Selecciona automáticamente la primera ciudad disponible que no posea incidencias técnicas,
         * o bien, mantiene la persistencia de enfoque sobre la ciudad al recargar caché.
         */
        if (this.cities.length > 0 && !this.selectedCity && !this.cities[0].hasError) {
          this.selectCity(this.cities[0]);
        } else if (this.selectedCity) {
          const updatedSelected = this.cities.find(c => c.name === this.selectedCity?.name);
          if (updatedSelected && !updatedSelected.hasError) {
            this.selectCity(updatedSelected);
          }
        }
      });

    /** 
     * Hidrata la lista con el dataset predeterminado solicitado para el entorno inicial.
     */

    const globalCities: string[] = [
  // América Latina
  'Guadalajara', 'Córdoba', 
  // Norteamérica
  'Nueva York', 'Los Ángeles',  'Miami',  
  // Asia
  'Tokio',  'Hong Kong', 

];


  const globalCitiesError: string[] = [
  // América Latina
  'Ciudad de México','Ciudad de Guatemala',

  // Europa
  'Fráncfort', 'Róterdam','Estocolmo', 

  // Oceanía y África
'Johannesburgo', 'Ciudad del Cabo'
];


    this.weatherService.loadCities(globalCitiesError);


    
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get totalCities(): number {
    return this.cities.length;
  }

  get averageTemp(): string {
    const validCities = this.cities.filter(c => !c.hasError);
    if (validCities.length === 0) return '0.0';
    
    const sum = validCities.reduce((acc, curr) => acc + curr.temperature, 0);
    const avg = sum / validCities.length;
    
    return this.scale === 'F' 
      ? ((avg * 9/5) + 32).toFixed(1) 
      : avg.toFixed(1);
  }

  selectCity(city: CityWeather) {
    if (city.hasError) return;
    this.selectedCity = city;
    this.updateChart(city);
  }

  updateChart(city: CityWeather) {
    if (!city.metrics) return;
    
    let temps = city.metrics.temperatures;
    if (this.scale === 'F') {
      temps = temps.map(t => (t * 9/5) + 32);
    }

    this.lineChartData = {
      labels: city.metrics.time,
      datasets: [
        {
          data: temps,
          label: `Temperatura (°${this.scale})`,
          fill: true,
          backgroundColor: 'rgba(130, 169, 219, 0.1)',
        }
      ]
    };
  }

  toggleScale(newScale: 'C' | 'F') {
    this.scale = newScale;
    if (this.selectedCity) {
      this.updateChart(this.selectedCity);
    }
  }

  clearCache() {
    this.weatherService.clearCacheAndReload();
  }

  /**
   * Rutinas asociadas al panel de inyección de ciudades secundarias.
   */
  showAddCityInput() {
    this.isAddingCity = true;
    setTimeout(() => {
      if (this.newCityInput) {
        this.newCityInput.nativeElement.focus();
      }
    }, 50);
  }

  confirmAddCity() {
    if (this.newCityName.trim()) {
      this.weatherService.addCity(this.newCityName.trim());
      this.newCityName = '';
    }
    this.isAddingCity = false;
  }

  /**
   * Intercepta la desactivación de la caja de búsqueda cuando el usuario hace clic fuera de su ámbito de interacción.
   * Valida posicionalmente el target del evento contra la estructura de control interna.
   * @param event - Evento nativo de propagación global de click
   */
  @HostListener('document:click', ['$event'])
  clickout(event: Event) {
    if (this.isAddingCity) {
      const clickedInside = this.elementRef.nativeElement.contains(event.target);
      const isInputOrButton = (event.target as HTMLElement).closest('.add-city-container');
      
      if (!isInputOrButton && clickedInside) {
        this.isAddingCity = false;
      }
    }
  }
}

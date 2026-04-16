import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CityWeather } from '../../models/weather.model';

@Component({
  selector: 'app-city-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './city-card.component.html',
  styleUrls: ['./city-card.component.scss']
})
export class CityCardComponent {
  @Input() city!: CityWeather;
  @Input() scale: 'C' | 'F' = 'C';
  @Input() isSelected = false;
  
  @Output() cardClick = new EventEmitter<CityWeather>();

  get displayTemperature(): number {
    if (this.scale === 'F') {
      return Math.round((this.city.temperature * 9/5) + 32);
    }
    return Math.round(this.city.temperature);
  }

  /**
   * Mapea los códigos WMO al icono de Bootstrap correspondiente.
   * @returns {string} Clase de CSS del icono.
   */
  get weatherIcon(): string {
    const code = this.city.weatherCode;
    if (code === 0) return 'bi bi-sun';
    if (code > 0 && code <= 3) return 'bi bi-cloud-sun';
    if (code >= 45 && code <= 48) return 'bi bi-cloud-fog';
    if (code >= 51 && code <= 67) return 'bi bi-cloud-drizzle';
    if (code >= 71 && code <= 77) return 'bi bi-snow';
    if (code >= 80 && code <= 82) return 'bi bi-cloud-rain';
    if (code >= 95) return 'bi bi-cloud-lightning-rain';
    return 'bi bi-cloud';
  }

  onClick() {
    this.cardClick.emit(this.city);
  }
}

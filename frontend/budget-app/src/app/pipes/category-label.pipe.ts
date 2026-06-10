import { Pipe, PipeTransform } from '@angular/core';

export const LABELS: Record<string, string> = {
  FOOD: 'Mâncare',
  TRANSPORT: 'Transport',
  HOUSING: 'Locuință',
  SHOPPING: 'Cumpărături',
  UTILITIES: 'Utilități',
  ENTERTAINMENT: 'Divertisment',
  HEALTH: 'Sănătate',
  EDUCATION: 'Educație',
  SALARY: 'Salariu',
  OTHER: 'Altele',
  INCOME: 'Venit',
  EXPENSE: 'Cheltuială',
};

@Pipe({ name: 'categoryLabel', standalone: true })
export class CategoryLabelPipe implements PipeTransform {
  transform(value: string): string {
    return LABELS[value] ?? value;
  }
}

import { Pipe, PipeTransform } from '@angular/core';

const FMT = new Intl.DateTimeFormat('ro-RO', 
  { day: 'numeric', month: 'long', year: 'numeric' });

@Pipe({ name: 'roDate', standalone: true })
export class RoDatePipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    const [year, month, day] = value.split('-').map(Number);
    return FMT.format(new Date(year, month - 1, day));
  }
}

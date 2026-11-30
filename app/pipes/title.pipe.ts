import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'title'
})
export class TitlePipe implements PipeTransform {
  transform(value: unknown): string {
    if (typeof value !== 'object' || value === null || !('title' in value)) {
      return '';
    }

    return typeof value.title === 'string' ? value.title : '';
  }
}

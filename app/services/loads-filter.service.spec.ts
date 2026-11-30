import { TestBed } from '@angular/core/testing';

import { LoadsFilterService } from './loads-filter.service';

describe('LoadsFilterService', () => {
  let service: LoadsFilterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadsFilterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('stores recent filters, restores date values, and tracks the default filter', () => {
    service.setHistorySize(2);
    service.saveFilterQuery({
      id: 'one',
      status0: true,
      status1: false,
      formedAfter: new Date('2024-01-01T00:00:00.000Z'),
      formedBefore: null,
      fromDepartment: 'a',
      toDepartment: 'any',
      service: 'any',
      packaging: 'any'
    });
    service.saveFilterQuery({
      id: 'two',
      status0: false,
      status1: true,
      formedAfter: null,
      formedBefore: new Date('2024-02-01T00:00:00.000Z'),
      fromDepartment: 'any',
      toDepartment: 'b',
      service: 'any',
      packaging: 'any'
    });
    service.saveFilterQuery({
      id: 'three',
      status0: true,
      status1: true,
      formedAfter: null,
      formedBefore: null,
      fromDepartment: 'any',
      toDepartment: 'any',
      service: 'any',
      packaging: 'any'
    });

    expect(service.getFilterHistory()).toHaveLength(2);
    expect(service.getFilterQuery(0)?.id).toBe('three');
    expect(service.getFilterQuery(1)?.id).toBe('two');
    expect(service.getFilterQuery(-1)).toBeNull();
    expect(service.getFilterQuery(2)).toBeNull();
    expect(service.getLastFilterQuery()?.id).toBe('three');
    expect(service.getFilterQuery(1)?.formedBefore).toBeInstanceOf(Date);

    service.saveFilterQuery(LoadsFilterService.FILTER_DEFAULT_VALUE);
    expect(service.getLastFilterQuery()).toBeNull();

    service.setHistorySize(0);
    service.setHistorySize(101);
    service.saveFilterQuery({
      id: 'four',
      status0: true,
      status1: true,
      formedAfter: null,
      formedBefore: null,
      fromDepartment: 'any',
      toDepartment: 'any',
      service: 'any',
      packaging: 'any'
    });
    expect(service.getFilterHistory()).toHaveLength(2);
  });
});

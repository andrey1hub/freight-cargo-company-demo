import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';

import { LoadService } from './load.service';
import { DataService } from './data.service';

describe('LoadService', () => {
  let service: LoadService;
  let dataService: any;

  const buildResponse = (payload: any) => new Observable(subscriber => {
    setTimeout(() => {
      subscriber.next(JSON.stringify(payload));
      subscriber.complete();
    }, 0);
  });

  beforeEach(() => {
    dataService = {
      createRequest: vi.fn(),
      readRequest: vi.fn(),
      updateRequest: vi.fn(),
      deleteRequest: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [LoadService, { provide: DataService, useValue: dataService }]
    });
    service = TestBed.inject(LoadService);
  });

  it('creates, reads, updates and deletes loads and filters them', async () => {
    const loadEntry = {
      id: 'load-1',
      status: { id: '1' },
      formed: '1000',
      fromDepartment: { id: 'dep-1' },
      toDepartment: { id: 'dep-2' },
      service: { id: 'srvc01' },
      packaging: { id: 'pkg-1' },
      length: '10',
      width: '20',
      height: '30',
      weight: '40',
      declaredCost: '50'
    };
    const flush = () => new Promise(resolve => setTimeout(resolve, 0));

    dataService.createRequest.mockReturnValue(buildResponse('load-1'));
    const createHandler = vi.fn();
    service.createLoad(createHandler, loadEntry as any);
    await flush();
    expect(dataService.createRequest).toHaveBeenCalledWith('load', 'entry', loadEntry);
    expect(createHandler).toHaveBeenCalledWith('load-1');

    dataService.readRequest.mockReturnValue(buildResponse({ data: loadEntry }));
    const readHandler = vi.fn();
    service.readLoad(readHandler, { id: 'load-1' } as any);
    await flush();
    expect(readHandler).toHaveBeenCalledWith(loadEntry);

    dataService.updateRequest.mockReturnValue(buildResponse('load-1'));
    const updateHandler = vi.fn();
    service.updateLoad(updateHandler, loadEntry as any);
    await flush();
    expect(updateHandler).toHaveBeenCalledWith('load-1');

    dataService.deleteRequest.mockReturnValue(buildResponse(true));
    const deleteHandler = vi.fn();
    service.deleteLoad(deleteHandler, { id: 'load-1' } as any);
    await flush();
    expect(deleteHandler).toHaveBeenCalledWith(true);

    const list = [loadEntry, {
      ...loadEntry,
      id: 'load-2',
      status: { id: '0' },
      fromDepartment: { id: 'dep-2' }
    }];
    dataService.readRequest.mockReturnValue(buildResponse({ data: list }));
    const listHandler = vi.fn();
    service.readLoadsList(listHandler);
    await flush();
    expect(listHandler).toHaveBeenCalledWith(list);
    expect(service.getStorage()).toEqual(list);

    const summaryHandler = vi.fn();
    dataService.readRequest.mockReturnValue(buildResponse({ data: { totalRecords: 2, totalInStorage: 1, totalWeight: 40, totalVolume: 6000 } }));
    service.readLoadsSummary(summaryHandler);
    await flush();
    expect(summaryHandler).toHaveBeenCalledWith({ totalRecords: 2, totalInStorage: 1, totalWeight: 40, totalVolume: 6000 });

    const filteredHandler = vi.fn();
    service.getFilteredLoadsList(filteredHandler, {
      fromDepartment: 'dep-1',
      status0: false,
      status1: true
    } as any);
    expect(filteredHandler).toHaveBeenCalledWith([loadEntry]);

    const broadFilterHandler = vi.fn();
    service.getFilteredLoadsList(broadFilterHandler, {
      id: 'LOAD',
      formedAfter: new Date(0),
      formedBefore: new Date(0),
      fromDepartment: 'filter-any-option',
      toDepartment: 'dep-2',
      service: 'srvc01',
      packaging: 'pkg-1',
      status0: true,
      status1: true
    } as any);
    expect(broadFilterHandler).toHaveBeenCalledWith([loadEntry, list[1]]);

    const emptyFilterHandler = vi.fn();
    service.getFilteredLoadsList(emptyFilterHandler, {} as any);
    expect(emptyFilterHandler).toHaveBeenCalledWith([loadEntry, list[1]]);

    (service as any).idsStorage = ['load-1', 'load-2'];
    const loadsIdsHandler = vi.fn();
    service.getLoadsIds(loadsIdsHandler);
    expect(loadsIdsHandler.mock.calls.at(-1)?.[0]).toEqual(['load-1', 'load-2']);

    (service as any).idsStorage = undefined;
    dataService.readRequest.mockReturnValue(buildResponse({ data: [loadEntry] }));
    const idsFromDatabaseHandler = vi.fn();
    service.getLoadsIds(idsFromDatabaseHandler);
    await flush();
    expect(idsFromDatabaseHandler).toHaveBeenCalledWith(['load-1']);
  });
});

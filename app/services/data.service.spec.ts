import { TestBed } from '@angular/core/testing';

import { DataService } from './data.service';
import { DatabaseApiService } from '@app/database-api-service/database-api.service';

describe('DataService', () => {
  let service: DataService;
  let databaseApiService: { dbApiRequest: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    databaseApiService = {
      dbApiRequest: vi.fn((subscriber: any, requestData: any) => {
        subscriber.next(JSON.stringify(requestData));
        subscriber.complete();
      })
    };

    TestBed.configureTestingModule({
      providers: [{ provide: DatabaseApiService, useValue: databaseApiService }]
    });
    service = TestBed.inject(DataService);
  });

  it('delegates command and CRUD requests to the database API layer', () => {
    const command = { command: 'generate', options: { quantity: 2 } } as any;
    service.execCommand('load', command).subscribe();
    expect(databaseApiService.dbApiRequest).toHaveBeenCalledWith(expect.anything(), {
      action: 'execcomm',
      entity: '',
      type: 'load',
      data: command
    });

    service.createRequest('load', 'entry', { id: '1', status: '1' } as any).subscribe();
    expect(databaseApiService.dbApiRequest).toHaveBeenCalledWith(expect.anything(), {
      action: 'create',
      entity: 'entry',
      type: 'load',
      data: { id: '1', status: '1' }
    });

    service.readRequest('load', 'entry', { id: '1' } as any).subscribe();
    expect(databaseApiService.dbApiRequest).toHaveBeenCalledWith(expect.anything(), {
      action: 'read',
      entity: 'entry',
      type: 'load',
      data: { id: '1' }
    });

    service.updateRequest('load', 'entry', { id: '1', status: '0' } as any).subscribe();
    expect(databaseApiService.dbApiRequest).toHaveBeenCalledWith(expect.anything(), {
      action: 'update',
      entity: 'entry',
      type: 'load',
      data: { id: '1', status: '0' }
    });

    service.deleteRequest('load', { id: '1' } as any).subscribe();
    expect(databaseApiService.dbApiRequest).toHaveBeenCalledWith(expect.anything(), {
      action: 'delete',
      entity: 'entry',
      type: 'load',
      data: { id: '1' }
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { Observable, Subscriber } from 'rxjs';

import { DatabaseApiService } from './database-api.service';
import { DatabaseService } from './database.service';

describe('DatabaseApiService', () => {
  let service: DatabaseApiService;
  let tables: Record<string, Array<any>>;
  let dbService: {
    checkAndPatchDb: ReturnType<typeof vi.fn>;
    readParsedDBTable: ReturnType<typeof vi.fn>;
    updateDBTable: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    tables = {
      settings: [],
      load: []
    };
    dbService = {
      checkAndPatchDb: vi.fn(() => true),
      readParsedDBTable: vi.fn((name: string) => tables[name] || []),
      updateDBTable: vi.fn((name: string, value: string) => {
        tables[name] = value ? JSON.parse(value) : [];
      })
    };
    TestBed.configureTestingModule({
      providers: [{ provide: DatabaseService, useValue: dbService }]
    });
    service = TestBed.inject(DatabaseApiService);
  });

  function request(data: any): Promise<any> {
    return new Promise(resolve => {
      new Observable(subscriber => {
        service.dbApiRequest(subscriber as Subscriber<any>, data);
      }).subscribe(value => resolve(JSON.parse(value as string)));
    });
  }

  it('dispatches create, read, update, and delete actions', async () => {
    const newRow = {
      id: 'load-1',
      status: '1',
      formed: '1000',
      declaredCost: '10',
      fromDepartment: '1982543442',
      height: '1',
      length: '2',
      packaging: '0241241240',
      service: 'srvc01',
      toDepartment: '2341412442',
      weight: '3',
      width: '4'
    };

    const createResult = await request({
      action: 'create', type: 'load', entity: 'entry', data: newRow
    });
    expect(createResult).toMatch(/^[A-Za-z]{10}$/);
    expect(tables['load']).toHaveLength(1);

    const readResult = await request({
      action: 'read', type: 'load', entity: 'collection', data: null
    });
    expect(readResult.data).toHaveLength(1);

    const updateResult = await request({
      action: 'update',
      type: 'load',
      entity: 'entry',
      data: { ...tables['load'][0], status: '0' }
    });
    expect(updateResult).toBe(tables['load'][0].id);

    const deleteResult = await request({
      action: 'delete', type: 'load', entity: 'entry', data: { id: tables['load'][0].id }
    });
    expect(deleteResult).toBe(true);
    expect(tables['load']).toHaveLength(0);
    expect(dbService.checkAndPatchDb).toHaveBeenCalledTimes(4);
  });

  it('dispatches commands and returns null for unsupported actions', async () => {
    const commandResult = await request({
      action: 'execcomm',
      type: 'db',
      entity: '',
      data: { command: 'reset', options: null }
    });
    expect(commandResult).toBe(true);
    expect(dbService.updateDBTable).toHaveBeenCalled();

    const unknownResult = await request({
      action: 'unknown', type: 'load', entity: '', data: null
    });
    expect(unknownResult).toBeNull();
  });
});

import { TestBed } from '@angular/core/testing';

import { DatabaseService } from './database.service';

describe('DatabaseService', () => {
  let service: DatabaseService;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(DatabaseService);
  });

  afterEach(() => window.localStorage.clear());

  it('reads and writes raw and parsed tables', () => {
    expect(service.readDBTable('load')).toBeNull();
    expect(service.readParsedDBTable('load')).toEqual([]);
    expect(service.readParsedDBTable('DB_REVISION')).toBeNull();

    service.updateDBTable('load', JSON.stringify([{ id: 'load-1' }]));
    expect(service.readParsedDBTable('load')).toEqual([{ id: 'load-1' }]);
  });

  it('patches missing and outdated revisions and rejects unsupported revisions', () => {
    expect(service.checkAndPatchDb()).toBe(true);
    expect(service.readDBTable('DB_REVISION')).toBe('3');

    service.updateDBTable('DB_REVISION', '2');
    service.updateDBTable('settings', '[{"id":"s1"}]');
    expect(service.checkAndPatchDb()).toBe(true);
    expect(service.readDBTable('settings')).toBe('');

    service.updateDBTable('DB_REVISION', '3');
    expect(service.checkAndPatchDb()).toBe(true);

    service.updateDBTable('DB_REVISION', '99');
    expect(service.checkAndPatchDb()).toBe(false);

    service.patchDb(99);
    expect(service.readDBTable('DB_REVISION')).toBe('3');
  });

  it('rejects dumps that do not pass the database schema check', () => {
    expect(DatabaseService.checkDbSchema({ settings: [], load: [] } as any)).toBe(false);
  });
});

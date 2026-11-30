import { ExeccommRequest } from './execcomm-request';

describe('ExeccommRequest', () => {
  it('handles generation, dump, restore and reset operations', () => {
    const settings = [{
      id: 's1',
      property: 'currentDepartment',
      modifier: 'text',
      stackId: '',
      value: '1982543442'
    }];
    const loadRows = [{
      id: 'load-1',
      status: '1',
      formed: '1000',
      declaredCost: '250',
      fromDepartment: '1982543442',
      height: '3',
      length: '4',
      packaging: '0241241240',
      service: 'srvc01',
      toDepartment: '2341412442',
      weight: '2',
      width: '5'
    }];
    const dbTables: Record<string, Array<any>> = {
      load: loadRows,
      settings
    };
    const dbService = {
      readParsedDBTable: (table: string) => dbTables[table] || [],
      updateDBTable: (table: string, raw: string) => {
        dbTables[table] = JSON.parse(raw || '[]');
      }
    } as any;
    const request = new ExeccommRequest(dbService);

    expect(request.getProcessorName({ action: 'execcomm', type: 'load', entity: '', data: { command: 'generate' } } as any)).toBe('processGenerateLoadsComm');

    const generated = request.processGenerateLoadsComm({
      action: 'execcomm',
      type: 'load',
      entity: '',
      data: {
        command: 'generate',
        options: {
          quantity: 2,
          formedSpanStart: new Date(0),
          formedSpanEnd: new Date(10_000),
          dbIdPrefix: 'demo'
        }
      }
    } as any);

    expect(generated).toBe(true);

    const revisionName = request.processGenerateStringComm({ action: 'execcomm', type: 'load', entity: '', data: { command: 'generateString' } } as any);
    expect(revisionName).toMatch(/^fccdemo-db-revision-/);

    const dump = request.processDumpDbComm({ action: 'execcomm', type: 'load', entity: '', data: { command: 'dump' } } as any);
    expect(['boolean', 'string']).toContain(typeof dump);

    const validDump = JSON.stringify({
      settings: [{
        id: 's1',
        property: 'currentDepartment',
        modifier: 'text',
        stackId: '',
        value: '1982543442'
      }],
      load: loadRows
    });
    const restored = request.processRestoreDbComm({
      action: 'execcomm',
      type: 'load',
      entity: '',
      data: {
        command: 'restore',
        options: { dump: validDump }
      }
    } as any);

    expect(restored).toBe(false);

    const reset = request.processResetDbComm({ action: 'execcomm', type: 'load', entity: '', data: { command: 'reset' } } as any);
    expect(reset).toBe(true);
  });
});

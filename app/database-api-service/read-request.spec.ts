import { ReadRequest } from './read-request';

describe('ReadRequest', () => {
  it('reads settings, entries and summaries', () => {
    const settings = [{
      id: 's1',
      property: 'currentDepartment',
      modifier: 'text',
      stackId: '',
      value: '1982543442'
    }];
    const rows = [{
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
    const dbService = {
      readParsedDBTable: (table: string) => table === 'settings' ? settings : table === 'load' ? rows : []
    } as any;
    const request = new ReadRequest(dbService);

    expect(request.getProcessorName({ action: 'read', type: 'load', entity: 'entry', data: { id: 'load-1' } } as any)).toBe('readLoadEntry');
    expect(request.readRow('load', 'load-1')).toEqual(rows[0]);

    const settingsResponse = request.readSettingsCollection({ action: 'read', type: 'settings', entity: 'collection', data: null });
    expect(settingsResponse.data).toEqual(settings);

    const loadsResponse: any = request.readLoadsCollection({ action: 'read', type: 'load', entity: 'collection', data: null });
    expect(loadsResponse.data).toHaveLength(1);
    expect(loadsResponse.data[0].status.id).toBe('1');
    expect(loadsResponse.data[0].fromDepartment.id).toBe('1982543442');

    const single: any = request.readLoadsEntry({ action: 'read', type: 'load', entity: 'entry', data: { id: 'load-1' } } as any);
    expect(single.data?.id).toBe('load-1');
    expect(single.data?.status.id).toBe('1');

    const summary: any = request.readLoadsSummary({ action: 'read', type: 'load', entity: 'summary', data: null });
    expect(summary.data.totalRecords).toBe(1);
    expect(summary.data.totalInStorage).toBe(1);
    expect(summary.data.totalWeight).toBe(2);
    expect(summary.data.totalVolume).toBe(60);
  });

  it('sets default settings when the table is empty', () => {
    const request = new ReadRequest({ readParsedDBTable: () => [] } as any);

    const result: any = request.readSettingsCollection({ action: 'read', type: 'settings', entity: 'collection', data: null });
    expect(result.data.some((item: any) => item.property === 'firstRunOfApp')).toBe(true);
  });
});

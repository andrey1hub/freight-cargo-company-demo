import { UpdateRequest } from './update-request';

describe('UpdateRequest', () => {
  it('updates rows and settings collections', () => {
    let rows: Array<any> = [{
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
      readParsedDBTable: () => rows,
      updateDBTable: (_name: string, raw: string) => {
        rows = JSON.parse(raw || '[]');
      }
    } as any;
    const request = new UpdateRequest(dbService);

    expect(request.getProcessorName({ action: 'update', type: 'load', entity: 'entry' } as any)).toBe('updateLoadEntry');

    const updatedLoadId = request.updateRow({
      action: 'update',
      type: 'load',
      entity: 'entry',
      data: {
        id: 'load-1',
        status: '0',
        formed: '2000',
        declaredCost: '300',
        fromDepartment: '1982543442',
        height: '4',
        length: '5',
        packaging: '0241241240',
        service: 'srvc01',
        toDepartment: '2341412442',
        weight: '7',
        width: '6'
      }
    });

    expect(updatedLoadId).toBe('load-1');
    expect(rows[0].status).toBe('0');

    const listIds = request.updateRowsList('load', [{
      id: 'load-2',
      status: '1',
      formed: '3000',
      declaredCost: '10',
      fromDepartment: '1982543442',
      height: '1',
      length: '1',
      packaging: '0241241240',
      service: 'srvc01',
      toDepartment: '2341412442',
      weight: '1',
      width: '1'
    }]);

    expect(listIds).toEqual(['load-2']);

    const settingsIds = request.updateSettingsCollection({
      action: 'update',
      type: 'settings',
      entity: 'collection',
      data: [
        { id: 's1', property: 'theme', modifier: 'text', stackId: '', value: 'dark' },
        { id: 's2', property: 'currentDepartment', modifier: 'text', stackId: '', value: 'dep-1' },
        { id: 's3', property: 'unitsSystem', modifier: 'text', stackId: '', value: 'cmkg' }
      ]
    } as any);

    expect(settingsIds).toEqual(['s1']);
    expect(request.updateLoadsEntry({
      action: 'update',
      type: 'load',
      entity: 'entry',
      data: rows[0]
    } as any)).toBe('load-1');
  });
});

import { CreateRequest } from './create-request';

describe('CreateRequest', () => {
  it('should build processor names and create rows', () => {
    let rows: Array<any> = [];
    const dbService = {
      readParsedDBTable: () => rows,
      updateDBTable: (_name: string, raw: string) => {
        rows = JSON.parse(raw || '[]');
      }
    } as any;
    const request = new CreateRequest(dbService);

    expect(request.getProcessorName({ action: 'create', type: 'load', entity: 'entry' } as any)).toBe('createLoadEntry');

    const rowId = request.createRow({
      action: 'create',
      type: 'load',
      entity: 'entry',
      data: {
        id: 'seed-id',
        status: '1',
        formed: '1000',
        declaredCost: '99',
        fromDepartment: 'dep-1',
        height: '12',
        length: '15',
        packaging: 'pkg-1',
        service: 'svc-1',
        toDepartment: 'dep-2',
        weight: '88',
        width: '7'
      }
    });

    expect(rowId).toMatch(/^[A-Za-z]{10}$/);
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe('1');

    const listIds = request.createRowsList('settings', [{
      id: 's1',
      property: 'currentDepartment',
      modifier: 'text',
      stackId: '',
      value: 'dep-1'
    }]);

    expect(listIds).toHaveLength(1);
    expect(listIds[0]).toMatch(/^[A-Za-z]{10}$/);

    const createdLoadId = request.createLoadEntry({
      action: 'create',
      type: 'load',
      entity: 'entry',
      data: {
        id: 'seed-load',
        status: '0',
        formed: '9000',
        fromDepartment: 'dep-1',
        toDepartment: 'dep-2',
        packaging: 'pkg-2',
        service: 'svc-2',
        declaredCost: '11',
        height: '2',
        length: '3',
        weight: '4',
        width: '5'
      }
    });

    expect(createdLoadId).toMatch(/^[A-Za-z]{10}$/);
    expect(rows[rows.length - 1].status).toBe('1');
    expect(rows[rows.length - 1].formed).toBeTruthy();
  });
});

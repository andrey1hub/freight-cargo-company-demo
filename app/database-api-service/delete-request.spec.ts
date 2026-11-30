import { DeleteRequest } from './delete-request';

describe('DeleteRequest', () => {
  it('removes matching rows from storage', () => {
    let rows: Array<any> = [{ id: 'keep' }, { id: 'remove' }];
    const dbService = {
      readParsedDBTable: () => rows,
      updateDBTable: (_name: string, raw: string) => {
        rows = JSON.parse(raw || '[]');
      }
    } as any;
    const request = new DeleteRequest(dbService);

    expect(request.getProcessorName({ action: 'delete', type: 'load', entity: 'entry', data: { id: 'remove' } } as any)).toBe('deleteRow');
    expect(request.deleteRow({ action: 'delete', type: 'load', entity: 'entry', data: { id: 'remove' } } as any)).toBe(true);
    expect(rows).toEqual([{ id: 'keep' }]);
  });
});

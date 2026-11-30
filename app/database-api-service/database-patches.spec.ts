import { databasePatches } from './database-patches';

describe('DatabasePatches', () => {
  it('should create an instance', () => {
    expect(databasePatches).toBeTruthy();
    expect(databasePatches['patchDbRev_1']).toBeTypeOf('function');
  });

  it('clears settings only when revision one has stored settings and always clears revision two', () => {
    const updateDBTable = vi.fn();
    databasePatches['patchDbRev_1']({
      readParsedDBTable: () => [{ id: 's1' }],
      updateDBTable
    } as any);
    expect(updateDBTable).toHaveBeenCalledWith('settings', '');

    updateDBTable.mockClear();
    databasePatches['patchDbRev_1']({
      readParsedDBTable: () => [],
      updateDBTable
    } as any);
    expect(updateDBTable).not.toHaveBeenCalled();

    databasePatches['patchDbRev_2']({
      readParsedDBTable: () => [],
      updateDBTable
    } as any);
    expect(updateDBTable).toHaveBeenCalledWith('settings', '');
  });
});

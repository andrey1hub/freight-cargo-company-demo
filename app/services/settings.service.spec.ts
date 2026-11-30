import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { SettingsService } from './settings.service';
import { DataService } from './data.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let router: { navigate: ReturnType<typeof vi.fn> };
  let dataService: {
    createRequest: ReturnType<typeof vi.fn>;
    readRequest: ReturnType<typeof vi.fn>;
    updateRequest: ReturnType<typeof vi.fn>;
  };

  const response = (data: any) => new Observable(subscriber => {
    setTimeout(() => {
      subscriber.next(JSON.stringify(data));
      subscriber.complete();
    }, 0);
  });

  beforeEach(() => {
    router = { navigate: vi.fn() };
    dataService = {
      createRequest: vi.fn(),
      readRequest: vi.fn(),
      updateRequest: vi.fn()
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: router },
        { provide: DataService, useValue: dataService }
      ]
    });
    service = TestBed.inject(SettingsService);
  });

  it('converts settings to and from db entries and clears storage', async () => {
    const stack = [
      { id: 's1', property: 'unitsSystem', modifier: 'select', stackId: 'unitsSystems', value: 'cmkg' },
      { id: 's2', property: 'currentDepartment', modifier: 'text', stackId: '', value: 'dep-1' },
      { id: 's3', property: 'showAdvanced', modifier: 'checkbox', stackId: '', value: '1' }
    ];

    const mapped = (service as any).convertSettingsToDbEntries({
      unitsSystem: 'cmkg',
      currentDepartment: 'dep-1',
      showAdvanced: true
    }, stack);

    expect(mapped[0].value).toBe('cmkg');
    expect(mapped[2].value).toBe('1');

    const converted = (service as any).convertDbEntriesToSettings(stack);
    expect(converted.unitsSystem.id).toBe('cmkg');
    expect(converted.showAdvanced).toBe(true);

    service.setStorage(stack);
    const callback = vi.fn();
    service.readSettings(callback);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(callback).toHaveBeenCalled();

    service.clearSettings();
    expect(router.navigate).toHaveBeenCalledWith(['system']);
  });

  it('creates settings from a stack and converts checkbox and range values', async () => {
    const stack = [
      { id: '', property: 'firstRunOfApp', modifier: 'text', stackId: '', value: 'yes' },
      { id: '', property: 'unitsSystem', modifier: 'select', stackId: 'unitsSystems', value: 'cmkg' },
      { id: '', property: 'currentDepartment', modifier: 'select', stackId: 'departments', value: '1982543442' },
      { id: '', property: 'showLoadsFilter', modifier: 'checkbox', stackId: '', value: '0' },
      { id: '', property: 'historySize', modifier: 'range', stackId: '', value: '5' }
    ];
    dataService.createRequest.mockReturnValue(response(['created-1', 'created-2', 'created-3', 'created-4', 'created-5']));
    const callback = vi.fn();
    service.createSettings(callback, {
      stack: stack as any,
      values: {
        firstRunOfApp: 'yes',
        unitsSystem: 'cmkg',
        currentDepartment: '1982543442',
        showLoadsFilter: false,
        historySize: 8
      } as any
    });
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(dataService.createRequest).toHaveBeenCalled();
    expect(callback).toHaveBeenCalled();
    const created = callback.mock.calls[0][0];
    expect(created.showLoadsFilter).toBe(false);
    expect(created.historySize).toBe(8);
    expect((service as any).getStorage()[0].id).toBe('created-1');
  });

  it('reads database settings and handles first-run redirects', async () => {
    const settings = [
      { id: '1', property: 'firstRunOfApp', modifier: 'text', stackId: '', value: 'yes' },
      { id: '2', property: 'unitsSystem', modifier: 'select', stackId: 'unitsSystems', value: 'cmkg' },
      { id: '3', property: 'currentDepartment', modifier: 'select', stackId: 'departments', value: '1982543442' },
      { id: '4', property: 'showLoadsFilter', modifier: 'checkbox', stackId: '', value: '1' },
      { id: '5', property: 'historySize', modifier: 'range', stackId: '', value: '12' },
      { id: '6', property: 'appName', modifier: 'unknown', stackId: '', value: 'ignored' }
    ];
    dataService.readRequest.mockReturnValue(response({ data: settings }));

    const callback = vi.fn();
    service.readSettings(callback);
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(router.navigate).toHaveBeenCalledWith(['system']);
    expect(callback).toHaveBeenCalled();
    expect(callback.mock.calls[0][0].firstRunOfApp).toEqual(settings);
    expect(callback.mock.calls[0][0].showLoadsFilter).toBe(true);
    expect(callback.mock.calls[0][0].historySize).toBe(12);

    router.navigate.mockClear();
    dataService.readRequest.mockReturnValue(response({
      data: settings.filter(item => item.property !== 'firstRunOfApp')
    }));
    const existingCallback = vi.fn();
    service.clearSettings();
    service.readSettings(existingCallback);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(router.navigate).toHaveBeenCalledWith(['system']);
    expect(existingCallback).toHaveBeenCalled();
    expect((service as any).getStorage()).toHaveLength(5);
  });

  it('updates only values represented in the existing settings stack', async () => {
    const stack = [
      { id: 's1', property: 'showLoadsFilter', modifier: 'checkbox', stackId: '', value: '0' },
      { id: 's2', property: 'currentDepartment', modifier: 'select', stackId: 'departments', value: '1982543442' }
    ];
    service.setStorage(stack);
    dataService.updateRequest.mockReturnValue(response(['s1', 's2']));
    const callback = vi.fn();

    service.updateSettings(callback, {
      showLoadsFilter: true,
      currentDepartment: '2341412442',
      unknown: 'ignored'
    } as any);
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(dataService.updateRequest).toHaveBeenCalled();
    expect(callback).toHaveBeenCalledWith(['s1', 's2']);
    expect((service as any).getStorage().map((entry: any) => entry.value)).toEqual(['1', '2341412442']);
  });
});

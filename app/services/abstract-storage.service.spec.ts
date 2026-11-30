import { AbstractStorageService } from './abstract-storage.service';

class ConcreteStorageService extends AbstractStorageService {}

describe('AbstractStorageService', () => {
  let service: AbstractStorageService;

  beforeEach(() => {
    service = new ConcreteStorageService();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

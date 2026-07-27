import { TestBed } from '@angular/core/testing';

import { LogDataStore } from './log-data-store';

describe('LogDataStore', () => {
  let service: LogDataStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LogDataStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

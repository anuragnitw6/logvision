import { TestBed } from '@angular/core/testing';

import { ApacheParser } from './apache-parser';

describe('ApacheParser', () => {
  let service: ApacheParser;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApacheParser);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

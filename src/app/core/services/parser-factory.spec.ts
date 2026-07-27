import { TestBed } from '@angular/core/testing';

import { ParserFactory } from './parser-factory';

describe('ParserFactory', () => {
  let service: ParserFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ParserFactory);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

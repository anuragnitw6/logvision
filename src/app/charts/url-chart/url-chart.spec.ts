import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UrlChart } from './url-chart';

describe('UrlChart', () => {
  let component: UrlChart;
  let fixture: ComponentFixture<UrlChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UrlChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UrlChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

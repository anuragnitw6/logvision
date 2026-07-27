import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MethodChart } from './method-chart';

describe('MethodChart', () => {
  let component: MethodChart;
  let fixture: ComponentFixture<MethodChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MethodChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MethodChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

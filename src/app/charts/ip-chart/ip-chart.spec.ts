import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpChart } from './ip-chart';

describe('IpChart', () => {
  let component: IpChart;
  let fixture: ComponentFixture<IpChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IpChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IpChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

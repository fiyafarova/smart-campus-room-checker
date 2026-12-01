import { describe, expect, it } from 'vitest';
import { minutesToLabel, labelToMinutes, endLabelToMinutes } from './time';

describe('time conversion (TM01-TM05)', () => {
  it('TM01 minutesToLabel(690) is "11:30"', () => {
    expect(minutesToLabel(690)).toBe('11:30');
  });

  it('TM02 minutesToLabel(0) is "00:00"', () => {
    expect(minutesToLabel(0)).toBe('00:00');
  });

  it('TM03 labelToMinutes("16:00") is 960', () => {
    expect(labelToMinutes('16:00')).toBe(960);
  });

  it('TM04 endLabelToMinutes("00:00") is 1440', () => {
    expect(endLabelToMinutes('00:00')).toBe(1440);
  });

  it('TM05 endLabelToMinutes("13:00") is 780', () => {
    expect(endLabelToMinutes('13:00')).toBe(780);
  });
});

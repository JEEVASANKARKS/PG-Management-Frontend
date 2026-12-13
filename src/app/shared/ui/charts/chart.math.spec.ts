import { chartScale, linePath, donutSegments } from './chart.math';

describe('chart math', () => {
  it('scales values into a target range', () => {
    expect(chartScale(50, 0, 100, 10, 110)).toBe(60);
  });

  it('returns the midpoint for a flat domain', () => {
    expect(chartScale(5, 5, 5, 0, 100)).toBe(50);
  });

  it('builds an SVG line path', () => {
    expect(linePath([0, 50, 100], 100, 100, 10)).toBe('M 10.00 90.00 L 50.00 50.00 L 90.00 10.00');
  });

  it('splits donut values into dash segments', () => {
    const segments = donutSegments([50, 30, 20], 58, 364.42);
    expect(segments).toHaveLength(3);
    expect(segments[0].length).toBeCloseTo(182.21);
  });
});

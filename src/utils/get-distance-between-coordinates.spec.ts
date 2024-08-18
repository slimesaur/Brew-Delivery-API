import { getDistanceBetweenCoordinates } from './get-distance-between-coordinates';

describe('getDistanceBetweenCoordinates', () => {
  const maxError = 2;
  it('should return 0 when the coordinates are the same', () => {
    const from = { latitude: 0, longitude: 0 };
    const to = { latitude: 0, longitude: 0 };
    const distance = getDistanceBetweenCoordinates(from, to);
    expect(distance).toBe(0);
  });

  it('should return the distance between two coordinates', () => {
    const from = {
      latitude: -25.31330448935919,
      longitude: -49.292467372286126,
    };
    const to = { latitude: -25.51908963863333, longitude: -49.20255871502589 };
    const distance = getDistanceBetweenCoordinates(from, to);

    const expected = 24.6;

    expect(distance).toBeCloseTo(expected, maxError);
  });

  it('should return the distance between two coordinates', () => {
    const from = {
      latitude: -25.31330448935919,
      longitude: -49.292467372286126,
    };
    const to = { latitude: -25.31330448935919, longitude: -49.292467372286126 };
    const distance = getDistanceBetweenCoordinates(from, to);

    expect(distance).toBeCloseTo(0, maxError);
  });
});

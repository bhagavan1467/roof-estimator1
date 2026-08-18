import { calculateEstimate } from '../src/lib/calculator';
import { AppConfig } from '../src/lib/types';

const mockSeedConfig: AppConfig = {
  config_version: 3,
  business: { name: 'Northline Roofing & Exteriors', region: 'Columbus, OH', currency: 'USD' },
  questions: [
    {
      key: 'roof_area',
      label: 'Roughly how big is your roof?',
      type: 'number',
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
    },
    {
      key: 'material',
      label: 'What material do you want?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.90 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 },
      ],
    },
    {
      key: 'pitch',
      label: 'How steep is the roof?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: 'low', label: 'Low', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: '1.12' },
        { value: 'steep', label: 'Steep', multiplier: 1.30 },
      ],
    },
    {
      key: 'layers',
      label: 'How many layers of old roofing?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: '0', label: 'None', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two layers', tear_off_per_sqft: 2.05 },
      ],
    },
    {
      key: 'stories',
      label: 'How many stories?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 },
      ],
    },
  ],
  modifiers: { waste_factor: 0.10, permit_flat_fee: 350, range_spread_pct: 12 },
};

describe('Calculation Engine', () => {
  test('calculates correct estimate for standard roof lead', () => {
    const answers = {
      roof_area: 2100,
      material: 'asphalt_arch',
      pitch: 'medium',
      layers: '1',
      stories: '2',
    };

    const result = calculateEstimate(answers, mockSeedConfig);

    expect(result.breakdown.effective_area).toBe(2310); // 2100 * 1.10
    expect(result.breakdown.base_material_cost).toBe(13629); // 2310 * 5.90
    expect(result.breakdown.tear_off_cost).toBe(2656.5); // 2310 * 1.15
    expect(result.breakdown.total_multiplier).toBe(1.21); // 1.12 * 1.08 = 1.2096 -> rounded 1.21
    expect(result.estimate_low).toBeGreaterThan(0);
    expect(result.estimate_high).toBeGreaterThan(result.estimate_low);
  });

  test('handles zero tear-off and base single storey multipliers', () => {
    const answers = {
      roof_area: 900,
      material: 'metal_standing',
      pitch: 'low',
      layers: '0',
      stories: '1',
    };

    const result = calculateEstimate(answers, mockSeedConfig);

    expect(result.breakdown.effective_area).toBe(990); // 900 * 1.10
    expect(result.breakdown.tear_off_cost).toBe(0);
    expect(result.breakdown.total_multiplier).toBe(1);
    expect(result.estimate_low).toBe(11111);
    expect(result.estimate_high).toBe(14141);
  });

  test('falls back to default min area when roof_area is invalid or missing', () => {
    const answers = {
      roof_area: -50,
      material: 'asphalt_3tab',
    };

    const result = calculateEstimate(answers, mockSeedConfig);
    expect(result.breakdown.effective_area).toBe(330); // min area 300 * 1.10
    expect(result.estimate_low).toBeGreaterThan(0);
  });
});

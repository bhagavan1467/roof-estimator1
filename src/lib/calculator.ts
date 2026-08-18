import { AppConfig, LeadAnswer, EstimateResult } from './types';

export function calculateEstimate(answers: LeadAnswer, config: AppConfig): EstimateResult {
  // 1. Extract roof_area
  let roofArea = 0;
  const rawArea = answers['roof_area'];
  if (rawArea !== undefined && rawArea !== null) {
    roofArea = typeof rawArea === 'number' ? rawArea : parseFloat(String(rawArea));
  }
  
  if (isNaN(roofArea) || roofArea <= 0) {
    // Fallback if not provided or invalid
    const areaQuestion = config.questions.find(q => q.key === 'roof_area');
    roofArea = areaQuestion?.min || 1000;
  }

  const wasteFactor = config.modifiers.waste_factor || 0.10;
  const permitFee = config.modifiers.permit_flat_fee || 350;
  const rangeSpreadPct = config.modifiers.range_spread_pct || 12;

  const effectiveArea = roofArea * (1 + wasteFactor);

  let materialRatePerSqft = 0;
  let tearOffRatePerSqft = 0;
  let totalMultiplier = 1.0;

  // Process all answered questions based on config
  config.questions.forEach((question) => {
    const userAnswer = answers[question.key];
    if (userAnswer === undefined || userAnswer === null || userAnswer === '') return;

    if (question.type === 'select' && question.options) {
      const selectedOption = question.options.find(
        (opt) => String(opt.value) === String(userAnswer)
      );

      if (selectedOption) {
        if (selectedOption.rate_per_sqft !== undefined) {
          materialRatePerSqft += selectedOption.rate_per_sqft;
        }
        if (selectedOption.tear_off_per_sqft !== undefined) {
          tearOffRatePerSqft += selectedOption.tear_off_per_sqft;
        }
        if (selectedOption.multiplier !== undefined) {
          const mult = typeof selectedOption.multiplier === 'number'
            ? selectedOption.multiplier
            : parseFloat(String(selectedOption.multiplier));
          if (!isNaN(mult) && mult > 0) {
            totalMultiplier *= mult;
          }
        }
      }
    }
  });

  // Base material cost and tear off cost
  const baseMaterialCost = effectiveArea * materialRatePerSqft;
  const tearOffCost = effectiveArea * tearOffRatePerSqft;

  // Subtotal before permit fee, scaled by combined multipliers
  const subtotal = (baseMaterialCost + tearOffCost) * totalMultiplier;

  // Total base including permit fee
  const totalBase = subtotal + permitFee;

  // Calculate range spread ±rangeSpreadPct
  const spreadFraction = rangeSpreadPct / 100;
  const estimateLow = Math.round(totalBase * (1 - spreadFraction));
  const estimateHigh = Math.round(totalBase * (1 + spreadFraction));

  return {
    estimate_low: Math.max(0, estimateLow),
    estimate_high: Math.max(0, estimateHigh),
    breakdown: {
      effective_area: Math.round(effectiveArea * 100) / 100,
      base_material_cost: Math.round(baseMaterialCost * 100) / 100,
      tear_off_cost: Math.round(tearOffCost * 100) / 100,
      subtotal: Math.round(subtotal * 100) / 100,
      total_multiplier: Math.round(totalMultiplier * 1000) / 1000,
      permit_fee: permitFee,
      midpoint_estimate: Math.round(totalBase),
    },
  };
}

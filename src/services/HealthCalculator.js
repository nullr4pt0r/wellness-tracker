class HealthCalculator {
  // Average semen volume per ejaculation: 2-5ml, we'll use 3.5ml
  // Nutritional content per 100ml semen (scientific data)
  static SEMEN_NUTRIENTS_PER_100ML = {
    protein: 5.04,        // grams
    zinc: 16.5,           // mg
    calcium: 25,          // mg
    magnesium: 11,        // mg
    potassium: 109,       // mg
    vitamin_c: 12.8,      // mg
    vitamin_b12: 0.3,     // mcg
    fructose: 272,        // mg (energy)
    calories: 15,         // kcal
    selenium: 0.056,      // mg
    phosphorus: 50,       // mg
  };

  // Calculate nutrients lost per relapse
  static calculateNutrientsLost(relapseCount = 1, avgVolumeMl = 3.5) {
    const volumeIn100ml = avgVolumeMl / 100;
    const nutrients = {};
    
    for (const [key, value] of Object.entries(this.SEMEN_NUTRIENTS_PER_100ML)) {
      nutrients[key] = (value * volumeIn100ml * relapseCount).toFixed(2);
    }
    
    return nutrients;
  }

  // Calculate daily nutritional needs based on user profile
  static calculateDailyNeeds(weight, height, age, activityLevel = 'moderate') {
    // BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
    // For men: BMR = 10 * weight(kg) + 6.25 * height(cm) - 5 * age + 5
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    
    // Activity multipliers
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    
    const tdee = bmr * (activityMultipliers[activityLevel] || 1.55);
    
    return {
      calories: Math.round(tdee),
      protein: Math.round(weight * 1.6),        // 1.6g per kg for recovery
      zinc: 11,                                  // RDA for adult males (mg)
      calcium: 1000,                             // RDA (mg)
      magnesium: 400,                            // RDA (mg)
      vitamin_c: 90,                             // RDA (mg)
      vitamin_b12: 2.4,                          // RDA (mcg)
      water: Math.round(weight * 35),            // ml per day
      selenium: 55,                              // RDA (mcg)
      vitamin_d: 600,                            // IU
      omega3: 1600,                              // mg (ALA)
    };
  }

  // Calculate post-relapse recovery nutrition boost
  static getRecoveryNutrition(nutrientsLost, dailyNeeds) {
    return {
      zinc_boost: Math.round(parseFloat(nutrientsLost.zinc) * 2),      // 2x lost
      protein_boost: Math.round(parseFloat(nutrientsLost.protein) * 3), // 3x lost
      vitamin_c_boost: 100,                                              // Extra 100mg
      water_boost: 500,                                                  // Extra 500ml
      calories_boost: 200,                                               // Extra 200 cal
    };
  }

  // Generate recovery meal plan
  static getRecoveryMealPlan(nutrientsLost) {
    const zincLost = parseFloat(nutrientsLost.zinc);
    const proteinLost = parseFloat(nutrientsLost.protein);
    
    return {
      immediate: [
        '💧 Drink 500ml water immediately',
        '🥤 Coconut water or electrolyte drink',
        '🍌 1-2 bananas (potassium replenishment)',
      ],
      next_24_hours: [
        `🥚 2-3 eggs (Zinc: ~1.3mg each, Protein: 6g each)`,
        `🥩 100g lean meat/chicken (Zinc: ~4-6mg, Protein: 25g)`,
        `🥜 Handful of pumpkin seeds (Zinc: ~2mg per 30g)`,
        `🥛 2 glasses milk (Calcium: 600mg, Protein: 16g)`,
        `🍊 2 oranges (Vitamin C: 140mg)`,
        `🐟 Fatty fish like salmon (Omega-3, Selenium, Protein)`,
        `🥗 Spinach salad (Magnesium, Folate)`,
        `🫘 Lentils/beans (Protein, Zinc, Iron)`,
      ],
      supplements: [
        'Zinc: 15-20mg supplement',
        'Magnesium: 200mg',
        'Vitamin D: 1000 IU',
        'Multivitamin with B-complex',
      ],
      avoid: [
        '❌ Junk food (depletes nutrients further)',
        '❌ Excessive caffeine (depletes zinc)',
        '❌ Alcohol (impairs nutrient absorption)',
        '❌ Processed sugars',
      ]
    };
  }

  // Calculate health impact score (0-100)
  static calculateHealthImpactScore(stats) {
    const { totalResets, currentStreak, totalDaysTracked } = stats;
    
    if (totalDaysTracked === 0) return 100;
    
    const successRate = ((totalDaysTracked - totalResets) / totalDaysTracked) * 100;
    const streakBonus = Math.min(currentStreak * 2, 30); // Up to 30 bonus points
    const resetPenalty = Math.min(totalResets * 5, 40);  // Up to 40 penalty
    
    const score = Math.max(0, Math.min(100, successRate + streakBonus - resetPenalty));
    return Math.round(score);
  }

  // Estimate testosterone impact
  static estimateTestosteroneImpact(daysSinceLastRelapse) {
    // Research shows testosterone peaks around day 7, then stabilizes
    if (daysSinceLastRelapse <= 7) {
      const increase = (daysSinceLastRelapse / 7) * 45; // Up to 45% increase
      return {
        percentageIncrease: Math.round(increase),
        status: daysSinceLastRelapse < 3 ? 'recovering' : 'increasing',
        message: `Testosterone ${Math.round(increase)}% above baseline`,
      };
    } else {
      return {
        percentageIncrease: 45,
        status: 'peak',
        message: 'Testosterone at optimal levels (45% above baseline)',
      };
    }
  }
}

// IMPORTANT: Export as default
export default HealthCalculator;
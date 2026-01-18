class DiseaseTracker {
  // Common conditions affected by frequent relapses
  static TRACKABLE_CONDITIONS = {
    physical: [
      'Erectile Dysfunction',
      'Premature Ejaculation',
      'Low Energy/Fatigue',
      'Hair Loss',
      'Acne',
      'Back Pain',
      'Weak Joints',
      'Poor Sleep Quality',
      'Frequent Colds/Infections',
      'Dark Circles',
      'Weak Eyesight',
    ],
    mental: [
      'Brain Fog',
      'Poor Concentration',
      'Anxiety',
      'Depression',
      'Social Anxiety',
      'Low Confidence',
      'Mood Swings',
      'Irritability',
      'Memory Issues',
    ],
    hormonal: [
      'Low Testosterone Symptoms',
      'Gynecomastia',
      'Low Libido',
      'Voice Changes',
    ]
  };

  // Get all symptoms as flat array
  static getAllSymptoms() {
    const all = [];
    Object.values(this.TRACKABLE_CONDITIONS).forEach(category => {
      all.push(...category);
    });
    return all.sort();
  }

  // Analyze correlation between relapses and symptoms
  static analyzeHealthCorrelation(healthLogs, events) {
    if (!healthLogs || healthLogs.length === 0) {
      return null;
    }

    const correlations = {};
    
    // Group events by date
    const relapseDates = events
      .filter(e => e.type === 'RESET')
      .map(e => new Date(e.timestamp).toDateString());
    
    // Check symptom severity on relapse days vs clean days
    healthLogs.forEach(log => {
      const logDate = new Date(log.date).toDateString();
      const isRelapseDay = relapseDates.includes(logDate);
      
      if (log.symptoms && Array.isArray(log.symptoms)) {
        log.symptoms.forEach(symptom => {
          if (!correlations[symptom.name]) {
            correlations[symptom.name] = {
              onRelapseDays: [],
              onCleanDays: []
            };
          }
          
          if (isRelapseDay) {
            correlations[symptom.name].onRelapseDays.push(symptom.severity);
          } else {
            correlations[symptom.name].onCleanDays.push(symptom.severity);
          }
        });
      }
    });
    
    // Calculate averages and correlation strength
    const analysis = {};
    for (const [symptom, data] of Object.entries(correlations)) {
      const avgOnRelapse = data.onRelapseDays.length > 0
        ? data.onRelapseDays.reduce((a, b) => a + b, 0) / data.onRelapseDays.length
        : 0;
      const avgOnClean = data.onCleanDays.length > 0
        ? data.onCleanDays.reduce((a, b) => a + b, 0) / data.onCleanDays.length
        : 0;
      
      const difference = avgOnRelapse - avgOnClean;
      
      analysis[symptom] = {
        averageSeverityOnRelapseDays: avgOnRelapse.toFixed(1),
        averageSeverityOnCleanDays: avgOnClean.toFixed(1),
        correlation: difference > 0.5 ? 'worsens_with_relapses' : 
                    difference < -0.5 ? 'improves_with_abstinence' : 'no_clear_correlation',
        difference: Math.abs(difference).toFixed(1),
        sampleSize: {
          relapseDays: data.onRelapseDays.length,
          cleanDays: data.onCleanDays.length
        }
      };
    }
    
    return analysis;
  }

  // Get top correlated symptoms (worst affected by relapses)
  static getTopCorrelatedSymptoms(correlation, limit = 5) {
    if (!correlation) return [];
    
    const sorted = Object.entries(correlation)
      .filter(([_, data]) => data.correlation === 'worsens_with_relapses')
      .sort((a, b) => parseFloat(b[1].difference) - parseFloat(a[1].difference))
      .slice(0, limit);
    
    return sorted.map(([symptom, data]) => ({
      symptom,
      impact: data.difference,
      onRelapse: data.averageSeverityOnRelapseDays,
      onClean: data.averageSeverityOnCleanDays
    }));
  }

  // Generate health improvement suggestions
  static getHealthImprovementPlan(symptoms) {
    const suggestions = [];
    
    const plans = {
      'Low Energy/Fatigue': {
        immediate: ['Take a 20-min power nap', 'Drink 500ml water', 'Eat a banana'],
        daily: ['Sleep 7-9 hours', 'Morning sunlight 15-20 min', 'Light exercise 30 min'],
        supplements: ['Vitamin D 2000 IU', 'B-Complex', 'Iron (if deficient)'],
        foods: ['Spinach', 'Almonds', 'Eggs', 'Sweet potato', 'Lentils']
      },
      'Hair Loss': {
        immediate: ['Scalp massage 5 min', 'Apply coconut oil'],
        daily: ['Biotin-rich foods', 'Reduce stress', 'Avoid hot water on scalp'],
        supplements: ['Biotin 5000 mcg', 'Zinc 15mg', 'Vitamin E'],
        foods: ['Eggs', 'Walnuts', 'Salmon', 'Spinach', 'Berries']
      },
      'Acne': {
        immediate: ['Wash face with gentle cleanser', 'Apply ice pack'],
        daily: ['Clean pillowcase daily', 'No touching face', 'Drink 3L water'],
        supplements: ['Zinc 30mg', 'Omega-3', 'Vitamin A'],
        foods: ['Green tea', 'Cucumber', 'Tomatoes', 'Avoid dairy & sugar']
      },
      'Brain Fog': {
        immediate: ['10 deep breaths', '5-min walk', 'Drink water'],
        daily: ['7-8 hours sleep', 'No screens 1hr before bed', 'Meditation 10 min'],
        supplements: ['Omega-3 1000mg', 'B12', 'Ginkgo Biloba'],
        foods: ['Blueberries', 'Fatty fish', 'Walnuts', 'Dark chocolate', 'Green tea']
      },
      'Anxiety': {
        immediate: ['4-7-8 breathing (4 in, 7 hold, 8 out)', 'Cold water on face'],
        daily: ['Meditation 15 min', 'Exercise 30 min', 'Limit caffeine'],
        supplements: ['Magnesium 400mg', 'L-Theanine', 'Ashwagandha'],
        foods: ['Chamomile tea', 'Bananas', 'Oats', 'Turkey', 'Yogurt']
      },
      'Poor Sleep Quality': {
        immediate: ['No screens now', 'Dark room', 'Cool temperature'],
        daily: ['Consistent sleep schedule', 'No caffeine after 2 PM', 'Evening walk'],
        supplements: ['Magnesium glycinate 200mg', 'Melatonin 3mg', 'L-Theanine'],
        foods: ['Almonds', 'Kiwi', 'Chamomile tea', 'Tart cherry juice', 'Warm milk']
      },
      'Depression': {
        immediate: ['Call a friend', '10-min walk outside', 'Listen to uplifting music'],
        daily: ['Morning sunlight', 'Exercise 30 min', 'Gratitude journal'],
        supplements: ['Omega-3 1000mg', 'Vitamin D 2000 IU', 'SAM-e'],
        foods: ['Fatty fish', 'Walnuts', 'Spinach', 'Berries', 'Fermented foods']
      },
      'Low Confidence': {
        immediate: ['Power pose 2 min', 'List 3 recent wins', 'Positive affirmation'],
        daily: ['Small daily wins', 'Exercise', 'Learn new skill 15 min'],
        supplements: ['Vitamin D', 'Ashwagandha', 'Rhodiola'],
        foods: ['High protein breakfast', 'Complex carbs', 'Avoid sugar crashes']
      },
      'Back Pain': {
        immediate: ['Ice pack 15 min', 'Gentle stretches', 'Lie on firm surface'],
        daily: ['Core exercises', 'Good posture', 'Ergonomic setup'],
        supplements: ['Magnesium 400mg', 'Turmeric', 'Omega-3'],
        foods: ['Anti-inflammatory foods', 'Ginger', 'Turmeric milk', 'Salmon']
      },
      'Premature Ejaculation': {
        immediate: ['Kegel exercises 10 reps', 'Deep breathing', 'Cold shower'],
        daily: ['PC muscle training', 'Reduce stress', 'Meditation'],
        supplements: ['Zinc 30mg', 'Magnesium', 'Ashwagandha'],
        foods: ['Oysters', 'Dark chocolate', 'Garlic', 'Pumpkin seeds']
      }
    };
    
    symptoms.forEach(symptom => {
      const plan = plans[symptom.name];
      if (plan) {
        suggestions.push({
          symptom: symptom.name,
          severity: symptom.severity,
          plan: plan
        });
      }
    });
    
    return suggestions;
  }

  // Get symptom trend (improving/worsening/stable)
  static getSymptomTrend(healthLogs, symptomName, days = 7) {
    const recentLogs = healthLogs
      .filter(log => {
        const logDate = new Date(log.date);
        const daysAgo = (new Date() - logDate) / (1000 * 60 * 60 * 24);
        return daysAgo <= days;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const severities = [];
    recentLogs.forEach(log => {
      const symptom = log.symptoms?.find(s => s.name === symptomName);
      if (symptom) {
        severities.push(symptom.severity);
      }
    });
    
    if (severities.length < 2) {
      return { trend: 'insufficient_data', change: 0 };
    }
    
    // Calculate trend (simple linear regression)
    const avgFirst = severities.slice(Math.floor(severities.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(severities.length / 2);
    const avgLast = severities.slice(0, Math.floor(severities.length / 2)).reduce((a, b) => a + b, 0) / Math.floor(severities.length / 2);
    
    const change = avgLast - avgFirst;
    
    return {
      trend: change > 0.5 ? 'worsening' : change < -0.5 ? 'improving' : 'stable',
      change: change.toFixed(1),
      current: severities[0],
      average: (severities.reduce((a, b) => a + b, 0) / severities.length).toFixed(1)
    };
  }
}

export default DiseaseTracker;
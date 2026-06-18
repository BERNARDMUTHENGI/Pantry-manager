exports.matchRecipes = (pantryItems, recipes) => {
  // Create a set of pantry item names (lowercase for matching)
  const pantryNames = new Set(
    pantryItems.map(item => item.name.toLowerCase())
  );

  // Create a map of pantry quantities
  const pantryQuantities = {};
  pantryItems.forEach(item => {
    pantryQuantities[item.name.toLowerCase()] = {
      quantity: item.quantity,
      unit: item.unit
    };
  });

  // Calculate match for each recipe
  const matchedRecipes = recipes.map(recipe => {
    // Count matching ingredients
    let matchedCount = 0;
    let missingIngredients = [];
    let availableIngredients = [];

    recipe.ingredients.forEach(ingredient => {
      const ingName = ingredient.name.toLowerCase();
      if (pantryNames.has(ingName)) {
        matchedCount++;
        availableIngredients.push({
          ...ingredient,
          available: true,
          pantryQuantity: pantryQuantities[ingName]?.quantity || 0
        });
      } else {
        missingIngredients.push(ingredient);
        availableIngredients.push({
          ...ingredient,
          available: false
        });
      }
    });

    const matchPercentage = recipe.ingredients.length > 0 
      ? Math.round((matchedCount / recipe.ingredients.length) * 100)
      : 0;

    return {
      ...recipe.toObject(),
      matchPercentage,
      matchedCount,
      totalIngredients: recipe.ingredients.length,
      missingIngredients,
      availableIngredients,
      // Determine if user has all ingredients
      isComplete: matchedCount === recipe.ingredients.length
    };
  });

  // Sort by match percentage (highest first)
  return matchedRecipes.sort((a, b) => b.matchPercentage - a.matchPercentage);
};
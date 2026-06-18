const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Recipe = require('../models/Recipe');
const PantryItem = require('../models/PantryItem');

// Get all recipes
router.get('/', async (req, res) => {
  try {
    const recipes = await Recipe.find();
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recipe suggestions based on pantry items
router.get('/suggestions', auth, async (req, res) => {
  try {
    // Get user's pantry items
    const pantryItems = await PantryItem.find({ userId: req.userId });
    
    // Get all recipes
    const allRecipes = await Recipe.find();
    
    // Match recipes with pantry items
    const suggestions = matchRecipes(pantryItems, allRecipes);
    
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single recipe
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Seed recipes (for demo)
router.post('/seed', async (req, res) => {
  try {
    const defaultRecipes = [
      {
        name: "Spaghetti Carbonara",
        ingredients: [
          { name: "Spaghetti", quantity: "400", unit: "g" },
          { name: "Eggs", quantity: "4", unit: "pieces" },
          { name: "Pancetta", quantity: "150", unit: "g" },
          { name: "Parmesan Cheese", quantity: "50", unit: "g" },
          { name: "Black Pepper", quantity: "1", unit: "tsp" },
          { name: "Salt", quantity: "1", unit: "tsp" }
        ],
        instructions: "1. Cook spaghetti according to package. 2. Fry pancetta until crispy. 3. Mix eggs and cheese. 4. Combine all and serve.",
        prepTime: 10,
        cookTime: 15,
        servings: 4,
        cuisine: "Italian",
        category: "Dinner"
      },
      {
        name: "Greek Salad",
        ingredients: [
          { name: "Tomatoes", quantity: "4", unit: "pieces" },
          { name: "Cucumber", quantity: "1", unit: "pieces" },
          { name: "Red Onion", quantity: "1", unit: "pieces" },
          { name: "Feta Cheese", quantity: "200", unit: "g" },
          { name: "Olives", quantity: "100", unit: "g" },
          { name: "Olive Oil", quantity: "4", unit: "tbsp" },
          { name: "Oregano", quantity: "1", unit: "tsp" }
        ],
        instructions: "1. Chop vegetables. 2. Crumble feta. 3. Add olives. 4. Dress with oil and oregano.",
        prepTime: 15,
        cookTime: 0,
        servings: 4,
        cuisine: "Greek",
        category: "Lunch"
      },
      {
        name: "Chicken Stir Fry",
        ingredients: [
          { name: "Chicken Breast", quantity: "500", unit: "g" },
          { name: "Bell Peppers", quantity: "2", unit: "pieces" },
          { name: "Broccoli", quantity: "300", unit: "g" },
          { name: "Soy Sauce", quantity: "4", unit: "tbsp" },
          { name: "Garlic", quantity: "3", unit: "pieces" },
          { name: "Ginger", quantity: "1", unit: "tbsp" },
          { name: "Vegetable Oil", quantity: "2", unit: "tbsp" }
        ],
        instructions: "1. Slice chicken. 2. Chop vegetables. 3. Stir fry chicken and veg. 4. Add sauce and serve.",
        prepTime: 20,
        cookTime: 15,
        servings: 4,
        cuisine: "Asian",
        category: "Dinner"
      }
    ];

    const count = await Recipe.countDocuments();
    if (count === 0) {
      await Recipe.insertMany(defaultRecipes);
      res.json({ message: 'Recipes seeded successfully' });
    } else {
      res.json({ message: 'Recipes already exist' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Recipe matching function
function matchRecipes(pantryItems, recipes) {
  const pantryNames = new Set(
    pantryItems.map(item => item.name.toLowerCase())
  );

  return recipes.map(recipe => {
    let matchedCount = 0;
    let missingIngredients = [];
    let availableIngredients = [];

    recipe.ingredients.forEach(ingredient => {
      const ingName = ingredient.name.toLowerCase();
      if (pantryNames.has(ingName)) {
        matchedCount++;
        availableIngredients.push({
          ...ingredient.toObject(),
          available: true
        });
      } else {
        missingIngredients.push(ingredient);
        availableIngredients.push({
          ...ingredient.toObject(),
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
      isComplete: matchedCount === recipe.ingredients.length
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);
}

module.exports = router;
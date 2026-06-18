import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Utensils, Clock, Users, ChefHat } from 'lucide-react';
import toast from 'react-hot-toast';

const RecipeSuggestions = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const res = await API.get('/recipes/suggestions');
      setRecipes(res.data);
    } catch (error) {
      toast.error('Failed to fetch recipe suggestions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Finding recipes...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Recipe Suggestions</h1>
      
      {recipes.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <Utensils className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No recipes found</h3>
          <p className="text-gray-600">Add more items to your pantry to get recipe suggestions!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <div
              key={recipe._id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedRecipe(recipe)}
            >
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{recipe.name}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-gray-600">{recipe.cuisine}</span>
                  <span className="text-sm text-gray-400">•</span>
                  <span className="text-sm text-gray-600">{recipe.category}</span>
                </div>
                
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    {recipe.prepTime + recipe.cookTime} min
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Users className="h-4 w-4" />
                    {recipe.servings} servings
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Match</span>
                    <span className="font-semibold text-blue-600">{recipe.matchPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 rounded-full h-2 transition-all"
                      style={{ width: `${recipe.matchPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {recipe.availableIngredients.slice(0, 5).map((ing, idx) => (
                    <span
                      key={idx}
                      className={`text-xs px-2 py-1 rounded ${
                        ing.available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {ing.name}
                    </span>
                  ))}
                  {recipe.missingIngredients.length > 0 && (
                    <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-800">
                      +{recipe.missingIngredients.length} more
                    </span>
                  )}
                </div>

                {recipe.isComplete && (
                  <div className="mt-3 text-sm font-medium text-green-600">
                    ✓ You have all ingredients!
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-gray-900">{selectedRecipe.name}</h2>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
              <span>{selectedRecipe.cuisine}</span>
              <span>•</span>
              <span>{selectedRecipe.category}</span>
              <span>•</span>
              <span>{selectedRecipe.prepTime + selectedRecipe.cookTime} min</span>
              <span>•</span>
              <span>{selectedRecipe.servings} servings</span>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">Ingredients</h3>
              <ul className="list-disc list-inside space-y-1">
                {selectedRecipe.ingredients.map((ing, idx) => {
                  const isAvailable = selectedRecipe.availableIngredients.some(
                    a => a.name.toLowerCase() === ing.name.toLowerCase()
                  );
                  return (
                    <li key={idx} className={isAvailable ? 'text-gray-700' : 'text-gray-400'}>
                      {ing.name} - {ing.quantity} {ing.unit}
                      {isAvailable && ' ✅'}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Instructions</h3>
              <p className="text-gray-700 whitespace-pre-line">{selectedRecipe.instructions}</p>
            </div>

            <button
              onClick={() => setSelectedRecipe(null)}
              className="mt-6 w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeSuggestions;
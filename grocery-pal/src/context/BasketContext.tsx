import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  hasNuts?: boolean;
  isHighProtein?: boolean;
  isLowSugar?: boolean;
  isHealthy?: boolean;
}

export interface BasketItem extends Product {
  quantity: number;
}

// 👇 ADDED `category` field to better classify nudges
export interface NudgeRecommendation {
  type: 'add' | 'swap';
  product: Product;
  reason: string;
  originalProduct?: Product;
  category?: 'nut-free' | 'protein' | 'healthy' | 'default'; // 👈 NEW
}

interface BasketState {
  items: BasketItem[];
  total: number;
  nudgeRecommendation: NudgeRecommendation | null;
  recommendations: Product[];
}

type BasketAction =
  | { type: 'ADD_ITEM'; product: Product }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'UPDATE_QUANTITY'; productId: string; quantity: number }
  | { type: 'SHOW_NUDGE'; recommendation: NudgeRecommendation }
  | { type: 'HIDE_NUDGE' }
  | { type: 'UPDATE_RECOMMENDATIONS'; recommendations: Product[] }
  | { type: 'CLEAR_BASKET' };

const basketReducer = (state: BasketState, action: BasketAction): BasketState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.id === action.product.id);
      let newItems;
      
      if (existingItem) {
        newItems = state.items.map(item =>
          item.id === action.product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, { ...action.product, quantity: 1 }];
      }

      const newTotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        ...state,
        items: newItems,
        total: newTotal,
      };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => item.id !== action.productId);
      const newTotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        ...state,
        items: newItems,
        total: newTotal,
      };
    }

    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map(item =>
        item.id === action.productId
          ? { ...item, quantity: Math.max(0, action.quantity) }
          : item
      ).filter(item => item.quantity > 0);

      const newTotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        ...state,
        items: newItems,
        total: newTotal,
      };
    }

    case 'SHOW_NUDGE':
      return {
        ...state,
        nudgeRecommendation: action.recommendation,
      };

    case 'HIDE_NUDGE':
      return {
        ...state,
        nudgeRecommendation: null,
      };

    case 'UPDATE_RECOMMENDATIONS':
      return {
        ...state,
        recommendations: action.recommendations,
      };

    case 'CLEAR_BASKET':
      return {
        ...state,
        items: [],
        total: 0,
      };

    default:
      return state;
  }
};

const initialState: BasketState = {
  items: [],
  total: 0,
  nudgeRecommendation: null,
  recommendations: [],
};

interface BasketContextType {
  state: BasketState;
  dispatch: React.Dispatch<BasketAction>;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  scanProduct: (product: Product) => void;
}

const BasketContext = createContext<BasketContextType | undefined>(undefined);

export const BasketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(basketReducer, initialState);

  const addItem = (product: Product) => {
    dispatch({ type: 'ADD_ITEM', product });
  };

  const removeItem = (productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', productId });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', productId, quantity });
  };

  const scanProduct = (product: Product) => {
    // First, check for specific product recommendations (like Greek yogurt)
    const specificNudge = generateNudgeRecommendation(product, state.items);
    
    if (specificNudge) {
      // For swap recommendations (like nut alternatives), don't add to basket
      if (specificNudge.type === 'swap') {
        dispatch({ type: 'SHOW_NUDGE', recommendation: specificNudge });
        const recommendations = generateRecommendations(product, state.items);
        dispatch({ type: 'UPDATE_RECOMMENDATIONS', recommendations });
        return;
      }
      // For add recommendations (like granola), add to basket first
      addItem(product);
      dispatch({ type: 'SHOW_NUDGE', recommendation: specificNudge });
      
      // Update recommendations after showing the nudge
      const recommendations = generateRecommendations(product, state.items);
      dispatch({ type: 'UPDATE_RECOMMENDATIONS', recommendations });
      return;
    } 
    // If no specific nudge, check for nut products — 👇 Only if explicitly true
    else if (product.hasNuts === true || product.name.toLowerCase().includes('nut')) {
      const salmonAlternative: Product = {
        id: 'salmon',
        name: 'Fresh Salmon Fillet 300g',
        price: 8.50,
        image: '/placeholder-salmon.jpg',
        category: 'fish',
        isHighProtein: true,
        isHealthy: true,
      };
      
      const nudgeRecommendation: NudgeRecommendation = {
        type: 'swap',
        product: salmonAlternative,
        reason: 'Nut allergy alert! Consider salmon as a healthy, nut-free alternative rich in omega-3 fatty acids',
        originalProduct: product,
        category: 'nut-free', // 👈 Explicitly categorized
      };
      
      dispatch({ type: 'SHOW_NUDGE', recommendation: nudgeRecommendation });
      const recommendations = generateRecommendations(product, state.items);
      dispatch({ type: 'UPDATE_RECOMMENDATIONS', recommendations });
      return;
    } 
    // For all other products, just add to basket
    else {
      addItem(product);
      const recommendations = generateRecommendations(product, state.items);
      dispatch({ type: 'UPDATE_RECOMMENDATIONS', recommendations });
    }
  };

  const value = {
    state,
    dispatch,
    addItem,
    removeItem,
    updateQuantity,
    scanProduct,
  };

  return (
    <BasketContext.Provider value={value}>
      {children}
    </BasketContext.Provider>
  );
};

export const useBasket = () => {
  const context = useContext(BasketContext);
  if (context === undefined) {
    throw new Error('useBasket must be used within a BasketProvider');
  }
  return context;
};

// Mock recommendation logic — 👇 Updated to include `category`
function generateNudgeRecommendation(product: Product, basketItems: BasketItem[]): NudgeRecommendation | null {
  // Greek Yogurt → Recommend High-Protein Granola
  if (product.name.toLowerCase().includes('greek yogurt')) {
    return {
      type: 'add',
      product: {
        id: 'high-protein-granola',
        name: 'High-Protein Granola 400g',
        price: 2.50,
        image: '/placeholder-granola.jpg',
        category: 'breakfast',
        isHighProtein: true,
        isHealthy: true,
      },
      reason: 'Power-up pairing: Add High-Protein Granola 400g (intro price £2.50)',
      category: 'protein', // 👈
    };
  }

  // Regular Energy Bar → Suggest High-Protein Low-Sugar Bar
  if (product.name.toLowerCase().includes('energy bar') && !product.isHighProtein) {
    return {
      type: 'swap',
      product: {
        id: 'high-protein-bar',
        name: 'High-Protein Low-Sugar Bar',
        price: product.price,
        image: '/placeholder-protein-bar.jpg',
        category: 'snacks',
        isHighProtein: true,
        isLowSugar: true,
      },
      reason: 'Smarter choice - try High-Protein Low-Sugar Bar (same price, higher protein)',
      originalProduct: product,
      category: 'protein', // 👈
    };
  }

  // Walnuts → Suggest salmon as a nut-free alternative with similar health benefits
  if (product.name.toLowerCase().includes('walnut') || product.hasNuts) {
    return {
      type: 'swap',
      product: {
        id: 'salmon',
        name: 'Fresh Salmon Fillet 300g',
        price: 8.50,
        image: '/placeholder-salmon.jpg',
        category: 'fish',
        isHighProtein: true,
        isHealthy: true,
      },
      reason: 'Nut allergy alert! Consider salmon as a healthy, nut-free alternative rich in omega-3 fatty acids',
      originalProduct: product,
      category: 'nut-free', // 👈
    };
  }

  return null;
}

function generateRecommendations(product: Product, basketItems: BasketItem[]): Product[] {
  const recommendations: Product[] = [];
  const productName = product.name.toLowerCase();
  const productCategory = product.category.toLowerCase();  
  const allProductNames = basketItems.map(item => item.name.toLowerCase());

  // Bread → Suggest Butter, Jam, Peanut Butter, Cheese
  if (productName.includes('bread')) {
    recommendations.push(
      {
        id: 'butter',
        name: 'Organic Butter 250g',
        price: 2.45,
        image: '/placeholder-butter.jpg',
        category: 'dairy',
      },
      {
        id: 'strawberry-jam',
        name: 'Strawberry Jam 340g',
        price: 2.15,
        image: '/placeholder-jam.jpg',
        category: 'condiments',
      },
      {
        id: 'peanut-butter',
        name: 'Crunchy Peanut Butter 340g',
        price: 2.50,
        image: '/placeholder-peanut-butter.jpg',
        category: 'spreads',
        isHighProtein: true
      },
      {
        id: 'cheddar-cheese',
        name: 'Mature Cheddar 200g',
        price: 2.20,
        image: '/placeholder-cheese.jpg',
        category: 'dairy',
        isHighProtein: true
      }
    );
  }

  // Pasta → Suggest Sauces, Cheese, Garlic Bread
  if (productName.includes('pasta')) {
    recommendations.push(
      {
        id: 'tomato-sauce',
        name: 'Tomato & Basil Pasta Sauce',
        price: 1.75,
        image: '/placeholder-sauce.jpg',
        category: 'condiments',
      },
      {
        id: 'pesto-sauce',
        name: 'Basil Pesto 190g',
        price: 2.10,
        image: '/placeholder-pesto.jpg',
        category: 'condiments',
      },
      {
        id: 'parmesan-cheese',
        name: 'Parmesan Cheese 150g',
        price: 2.80,
        image: '/placeholder-parmesan.jpg',
        category: 'dairy',
        isHighProtein: true
      },
      {
        id: 'garlic-bread',
        name: 'Garlic Baguette',
        price: 1.50,
        image: '/placeholder-garlic-bread.jpg',
        category: 'bakery',
      }
    );
  }

  // Milk → Suggest Cereal, Cookies, Coffee, Tea
  if (productName.includes('milk') || productCategory === 'dairy') {
    recommendations.push(
      {
        id: 'cereal',
        name: 'Wholegrain Cereal 500g',
        price: 2.80,
        image: '/placeholder-cereal.jpg',
        category: 'breakfast',
        isHighProtein: true,
        isLowSugar: true
      },
      {
        id: 'chocolate-chip-cookies',
        name: 'Chocolate Chip Cookies 200g',
        price: 1.50,
        image: '/placeholder-cookies.jpg',
        category: 'snacks',
      },
      {
        id: 'ground-coffee',
        name: 'Arabica Ground Coffee 200g',
        price: 3.50,
        image: '/placeholder-coffee.jpg',
        category: 'beverages',
      },
      {
        id: 'english-breakfast-tea',
        name: 'English Breakfast Tea 80 Bags',
        price: 2.20,
        image: '/placeholder-tea.jpg',
        category: 'beverages',
      }
    );
  }

  // Meat → Suggest Marinades, Herbs, Side Dishes
  if (['chicken', 'beef', 'pork', 'lamb', 'fish'].some(meat => productName.includes(meat))) {
    recommendations.push(
      {
        id: 'bbq-marinade',
        name: 'BBQ Marinade 200ml',
        price: 1.80,
        image: '/placeholder-bbq.jpg',
        category: 'condiments',
      },
      {
        id: 'mixed-herbs',
        name: 'Dried Mixed Herbs 15g',
        price: 1.20,
        image: '/placeholder-herbs.jpg',
        category: 'spices',
      },
      {
        id: 'frozen-veggies',
        name: 'Frozen Mixed Vegetables 1kg',
        price: 1.50,
        image: '/placeholder-frozen-veggies.jpg',
        category: 'frozen',
        isHealthy: true
      },
      {
        id: 'rice',
        name: 'Basmati Rice 1kg',
        price: 1.80,
        image: '/placeholder-rice.jpg',
        category: 'pantry',
      }
    );
  }

  // Nuts → Suggest nut-free alternatives with similar benefits
  if (productCategory === 'nuts' || productName.includes('nut')) {
    recommendations.push(
      {
        id: 'salmon',
        name: 'Fresh Salmon Fillet 300g',
        price: 8.50,
        image: '/placeholder-salmon.jpg',
        category: 'fish',
        isHighProtein: true,
        isHealthy: true,
      },
      {
        id: 'avocado',
        name: 'Ripe Avocado (pack of 2)',
        price: 2.20,
        image: '/placeholder-avocado.jpg',
        category: 'fruit',
        isHealthy: true,
      },
      {
        id: 'flaxseeds',
        name: 'Flaxseeds 200g',
        price: 2.50,
        image: '/placeholder-flaxseeds.jpg',
        category: 'seeds',
        isHealthy: true,
      },
      {
        id: 'olive-oil',
        name: 'Extra Virgin Olive Oil 500ml',
        price: 5.99,
        image: '/placeholder-olive-oil.jpg',
        category: 'pantry',
        isHealthy: true,
      }
    );
  }

  // Healthy items → Suggest complementary healthy options
  if (product.isHealthy || product.isHighProtein || product.isLowSugar) {
    recommendations.push(
      {
        id: 'greek-yogurt',
        name: 'Greek Yogurt 500g',
        price: 2.00,
        image: '/placeholder-yogurt.jpg',
        category: 'dairy',
        isHighProtein: true,
        isLowSugar: true
      },
      {
        id: 'almonds',
        name: 'Raw Almonds 200g',
        price: 3.50,
        image: '/placeholder-almonds.jpg',
        category: 'snacks',
        isHighProtein: true,
        isHealthy: true
      },
      {
        id: 'quinoa',
        name: 'Organic Quinoa 500g',
        price: 3.00,
        image: '/placeholder-quinoa.jpg',
        category: 'pantry',
        isHighProtein: true,
        isHealthy: true
      }
    );
  }

  // Remove any items that are already in the basket
  return recommendations.filter(
    rec => !basketItems.some(item => item.id === rec.id)
  );
}
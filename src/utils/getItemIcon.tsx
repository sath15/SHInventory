import { 
  Apple, 
  Milk, 
  Beef, 
  Wheat, 
  Cookie,
  Fish,
  Egg,
  Cherry,
  Carrot,
  Salad,
  Pizza,
  Sandwich,
  Coffee,
  Wine,
  IceCream,
  Cake,
  Soup,
  Drumstick,
  Croissant,
  Banana,
  Grape,
  Package,
  type LucideIcon
} from "lucide-react";

// Map categories and item names to appropriate icons
export function getItemIcon(itemName: string, category: string): LucideIcon {
  const name = itemName.toLowerCase();
  const cat = category.toLowerCase();

  // Check specific item names first
  if (name.includes('milk')) return Milk;
  if (name.includes('bread')) return Wheat;
  if (name.includes('chicken') || name.includes('poultry')) return Drumstick;
  if (name.includes('beef') || name.includes('steak')) return Beef;
  if (name.includes('fish') || name.includes('salmon') || name.includes('tuna')) return Fish;
  if (name.includes('egg')) return Egg;
  if (name.includes('cheese')) return Milk;
  if (name.includes('yogurt')) return Milk;
  if (name.includes('apple')) return Apple;
  if (name.includes('banana')) return Banana;
  if (name.includes('grape') || name.includes('berry')) return Grape;
  if (name.includes('tomato')) return Cherry;
  if (name.includes('carrot')) return Carrot;
  if (name.includes('lettuce') || name.includes('salad')) return Salad;
  if (name.includes('pizza')) return Pizza;
  if (name.includes('sandwich')) return Sandwich;
  if (name.includes('coffee') || name.includes('tea')) return Coffee;
  if (name.includes('wine') || name.includes('beer')) return Wine;
  if (name.includes('ice cream')) return IceCream;
  if (name.includes('cake')) return Cake;
  if (name.includes('cookie') || name.includes('biscuit')) return Cookie;
  if (name.includes('soup')) return Soup;
  if (name.includes('croissant') || name.includes('pastry')) return Croissant;

  // Fallback to category-based icons
  if (cat.includes('produce') || cat.includes('fruit') || cat.includes('vegetable')) return Apple;
  if (cat.includes('dairy')) return Milk;
  if (cat.includes('meat') || cat.includes('seafood')) return Beef;
  if (cat.includes('bakery') || cat.includes('bread')) return Wheat;
  if (cat.includes('frozen')) return IceCream;
  if (cat.includes('pantry') || cat.includes('canned')) return Package;
  if (cat.includes('beverage') || cat.includes('drink')) return Coffee;
  if (cat.includes('snack')) return Cookie;

  // Default icon
  return Package;
}

// Get icon color based on category
export function getIconColor(category: string): string {
  const cat = category.toLowerCase();
  
  if (cat.includes('produce') || cat.includes('fruit') || cat.includes('vegetable')) return 'text-green-600';
  if (cat.includes('dairy')) return 'text-blue-600';
  if (cat.includes('meat') || cat.includes('seafood')) return 'text-red-600';
  if (cat.includes('bakery')) return 'text-amber-600';
  if (cat.includes('frozen')) return 'text-cyan-600';
  if (cat.includes('pantry')) return 'text-orange-600';
  if (cat.includes('beverage')) return 'text-purple-600';
  if (cat.includes('snack')) return 'text-pink-600';
  
  return 'text-primary';
}

// Get background color for icon container
export function getIconBgColor(category: string): string {
  const cat = category.toLowerCase();
  
  if (cat.includes('produce') || cat.includes('fruit') || cat.includes('vegetable')) return 'bg-green-100 dark:bg-green-900/20';
  if (cat.includes('dairy')) return 'bg-blue-100 dark:bg-blue-900/20';
  if (cat.includes('meat') || cat.includes('seafood')) return 'bg-red-100 dark:bg-red-900/20';
  if (cat.includes('bakery')) return 'bg-amber-100 dark:bg-amber-900/20';
  if (cat.includes('frozen')) return 'bg-cyan-100 dark:bg-cyan-900/20';
  if (cat.includes('pantry')) return 'bg-orange-100 dark:bg-orange-900/20';
  if (cat.includes('beverage')) return 'bg-purple-100 dark:bg-purple-900/20';
  if (cat.includes('snack')) return 'bg-pink-100 dark:bg-pink-900/20';
  
  return 'bg-primary/10';
}

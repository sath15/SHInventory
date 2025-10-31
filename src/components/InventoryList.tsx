import { useState, useEffect } from "react";
import { GroceryItem } from "./AddItemDialog";
import { ItemCard } from "./ItemCard";
import { InventoryTable } from "./InventoryTable";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Plus, Search, ShoppingBasket, Grid3x3, Table2 } from "lucide-react";

interface InventoryListProps {
  items: GroceryItem[];
  onAddItem: () => void;
  onEditItem: (item: GroceryItem) => void;
  onDeleteItem: (id: string) => void;
  getDaysUntilExpiry: (expiryDate: string) => number;
}

export function InventoryList({ 
  items, 
  onAddItem, 
  onEditItem, 
  onDeleteItem,
  getDaysUntilExpiry 
}: InventoryListProps) {
  const [filteredItems, setFilteredItems] = useState<GroceryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [expiryFilter, setExpiryFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");

  // Calculate statistics
  const expiredItems = items.filter(item => getDaysUntilExpiry(item.expiryDate) < 0).length;
  const expiringSoonItems = items.filter(item => {
    const days = getDaysUntilExpiry(item.expiryDate);
    return days >= 0 && days <= 7;
  }).length;
  const freshItems = items.filter(item => getDaysUntilExpiry(item.expiryDate) > 7).length;
  const categories = [...new Set(items.map(item => item.category))];

  // Filter items
  useEffect(() => {
    let filtered = items;

    // Category filter
    if (categoryFilter !== "All") {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }

    // Expiry filter
    if (expiryFilter === "expired") {
      filtered = filtered.filter(item => getDaysUntilExpiry(item.expiryDate) < 0);
    } else if (expiryFilter === "expiring-soon") {
      filtered = filtered.filter(item => {
        const days = getDaysUntilExpiry(item.expiryDate);
        return days >= 0 && days <= 7;
      });
    } else if (expiryFilter === "fresh") {
      filtered = filtered.filter(item => getDaysUntilExpiry(item.expiryDate) > 7);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.notes.toLowerCase().includes(query)
      );
    }

    // Sort by expiry date (soonest first)
    filtered.sort((a, b) => {
      const daysA = getDaysUntilExpiry(a.expiryDate);
      const daysB = getDaysUntilExpiry(b.expiryDate);
      return daysA - daysB;
    });

    setFilteredItems(filtered);
  }, [items, searchQuery, categoryFilter, expiryFilter, getDaysUntilExpiry]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="mb-1">Inventory</h2>
          <p className="text-muted-foreground">
            {items.length} {items.length === 1 ? 'item' : 'items'} in your inventory
          </p>
        </div>
        <Button onClick={onAddItem} size="lg" className="ripple">
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Expiry Status Tabs */}
        <Tabs value={expiryFilter} onValueChange={setExpiryFilter}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All Items</TabsTrigger>
            <TabsTrigger value="expired" className="data-[state=active]:text-red-600">
              Expired ({expiredItems})
            </TabsTrigger>
            <TabsTrigger value="expiring-soon" className="data-[state=active]:text-orange-600">
              Expiring Soon ({expiringSoonItems})
            </TabsTrigger>
            <TabsTrigger value="fresh" className="data-[state=active]:text-green-600">
              Fresh ({freshItems})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search, Category Filter, and View Toggle */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {categories.sort().map(category => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* View Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("grid")}
              className="ripple"
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("table")}
              className="ripple"
            >
              <Table2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Items View */}
      {filteredItems.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onEdit={onEditItem}
                onDelete={onDeleteItem}
              />
            ))}
          </div>
        ) : (
          <InventoryTable
            items={filteredItems}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            getDaysUntilExpiry={getDaysUntilExpiry}
          />
        )
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-xl bg-muted/20">
          <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <ShoppingBasket className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2">No items found</h3>
          <p className="text-muted-foreground mb-6">
            {searchQuery || categoryFilter !== "All" || expiryFilter !== "all"
              ? "Try adjusting your search or filters"
              : "Get started by adding your first item"}
          </p>
          {!searchQuery && categoryFilter === "All" && expiryFilter === "all" && (
            <Button onClick={onAddItem} size="lg" className="ripple shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Item
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

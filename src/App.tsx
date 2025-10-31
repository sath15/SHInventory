import { useState, useEffect } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { SignupScreen } from "./components/SignupScreen";
import { Dashboard } from "./components/Dashboard";
import { InventoryList } from "./components/InventoryList";
import { AlertsPage } from "./components/AlertsPage";
import { Header } from "./components/Header";
import { AddItemDialog, GroceryItem } from "./components/AddItemDialog";
import { toast, Toaster } from "sonner@2.0.3";
import { supabase } from "./utils/supabase/client";
import { projectId, publicAnonKey } from "./utils/supabase/info";

// Sample initial data
const SAMPLE_ITEMS: GroceryItem[] = [
  {
    id: "1",
    name: "Fresh Milk",
    category: "Dairy",
    quantity: 2,
    unit: "L",
    purchaseDate: "2025-10-18",
    expiryDate: "2025-10-31",
    location: "Fridge",
    notes: "Organic whole milk"
  },
  {
    id: "2",
    name: "Tomatoes",
    category: "Produce",
    quantity: 6,
    unit: "pieces",
    purchaseDate: "2025-10-28",
    expiryDate: "2025-11-02",
    location: "Counter",
    notes: "Organic cherry tomatoes"
  },
  {
    id: "3",
    name: "Chicken Breast",
    category: "Meat & Seafood",
    quantity: 1,
    unit: "kg",
    purchaseDate: "2025-10-29",
    expiryDate: "2025-11-01",
    location: "Fridge",
    notes: "Free-range chicken"
  },
  {
    id: "4",
    name: "Whole Wheat Bread",
    category: "Bakery",
    quantity: 1,
    unit: "packages",
    purchaseDate: "2025-10-28",
    expiryDate: "2025-11-04",
    location: "Pantry",
    notes: "Sliced loaf"
  },
  {
    id: "5",
    name: "Yogurt",
    category: "Dairy",
    quantity: 4,
    unit: "cups",
    purchaseDate: "2025-10-25",
    expiryDate: "2025-11-08",
    location: "Fridge",
    notes: "Greek yogurt"
  }
];

type AuthScreen = 'login' | 'signup';
type AppScreen = 'dashboard' | 'inventory' | 'alerts';

export default function App() {
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('dashboard');
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Session check error:", error);
          setLoading(false);
          return;
        }

        if (session?.access_token && session?.user) {
          setUserId(session.user.id);
          setUserEmail(session.user.email || "");
          setAccessToken(session.access_token);
          setIsAuthenticated(true);
          
          // Fetch items from server
          await fetchItems(session.access_token);
        }
      } catch (error) {
        console.error("Session check exception:", error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  // Fetch items from server
  const fetchItems = async (token: string) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5b4b2a1/items`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        console.error("Failed to fetch items:", await response.text());
        // Initialize with sample data if fetch fails
        setItems(SAMPLE_ITEMS);
        return;
      }

      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        setItems(data.items);
      } else {
        // Initialize with sample data for new users
        setItems(SAMPLE_ITEMS);
        // Save sample items to server
        for (const item of SAMPLE_ITEMS) {
          await saveItemToServer(item, token);
        }
      }
    } catch (error) {
      console.error("Fetch items error:", error);
      setItems(SAMPLE_ITEMS);
    }
  };

  // Save item to server
  const saveItemToServer = async (item: GroceryItem, token?: string) => {
    try {
      const authToken = token || accessToken;
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5b4b2a1/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify(item),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to save item to server:", errorText);
        toast.error("Failed to save item");
        return false;
      }

      return true;
    } catch (error) {
      console.error("Save item error:", error);
      toast.error("Failed to save item");
      return false;
    }
  };

  // Delete item from server
  const deleteItemFromServer = async (itemId: string) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5b4b2a1/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to delete item from server:", errorText);
        toast.error("Failed to delete item");
        return false;
      }

      return true;
    } catch (error) {
      console.error("Delete item error:", error);
      toast.error("Failed to delete item");
      return false;
    }
  };

  // Helper function to calculate days until expiry
  const getDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);
    return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  // Authentication handlers
  const handleLogin = async (id: string, email: string, token: string) => {
    setUserId(id);
    setUserEmail(email);
    setAccessToken(token);
    setIsAuthenticated(true);
    
    // Fetch items after login
    await fetchItems(token);
  };

  const handleSignup = async (id: string, email: string, token: string) => {
    setUserId(id);
    setUserEmail(email);
    setAccessToken(token);
    setIsAuthenticated(true);
    
    // Initialize with sample items for new users
    setItems(SAMPLE_ITEMS);
    for (const item of SAMPLE_ITEMS) {
      await saveItemToServer(item, token);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setIsAuthenticated(false);
      setUserEmail("");
      setUserId("");
      setAccessToken("");
      setItems([]);
      setCurrentScreen('dashboard');
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  // Item handlers
  const handleSaveItem = async (item: GroceryItem) => {
    const success = await saveItemToServer(item);
    
    if (success) {
      if (editingItem) {
        setItems(items.map(i => i.id === item.id ? item : i));
        toast.success("Item updated successfully");
      } else {
        setItems([...items, item]);
        toast.success("Item added successfully");
      }
      setEditingItem(null);
    }
  };

  const handleEditItem = (item: GroceryItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    const success = await deleteItemFromServer(id);
    
    if (success) {
      setItems(items.filter(item => item.id !== id));
      toast.success("Item deleted successfully");
    }
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  // Calculate alert count
  const expiredItems = items.filter(item => getDaysUntilExpiry(item.expiryDate) < 0).length;
  const expiringSoonItems = items.filter(item => {
    const days = getDaysUntilExpiry(item.expiryDate);
    return days >= 0 && days <= 7;
  }).length;
  const alertCount = expiredItems + expiringSoonItems;

  // Show loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center animate-bounce-in">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-primary"></div>
          </div>
          <p className="text-muted-foreground">Loading your inventory...</p>
        </div>
      </div>
    );
  }

  // Show auth screens if not authenticated
  if (!isAuthenticated) {
    if (authScreen === 'login') {
      return (
        <>
          <LoginScreen
            onLogin={handleLogin}
            onNavigateToSignup={() => setAuthScreen('signup')}
          />
          <Toaster position="top-center" />
        </>
      );
    } else {
      return (
        <>
          <SignupScreen
            onSignup={handleSignup}
            onNavigateToLogin={() => setAuthScreen('login')}
          />
          <Toaster position="top-center" />
        </>
      );
    }
  }

  // Main app screens
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 animate-fade-in">
      <Header
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        onLogout={handleLogout}
        userEmail={userEmail}
        alertCount={alertCount}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {currentScreen === 'dashboard' && (
          <div className="animate-slide-up">
            <Dashboard
              items={items}
              onAddItem={handleAddNew}
              onViewInventory={() => setCurrentScreen('inventory')}
              onViewAlerts={() => setCurrentScreen('alerts')}
              getDaysUntilExpiry={getDaysUntilExpiry}
            />
          </div>
        )}

        {currentScreen === 'inventory' && (
          <div className="animate-slide-up">
            <InventoryList
              items={items}
              onAddItem={handleAddNew}
              onEditItem={handleEditItem}
              onDeleteItem={handleDeleteItem}
              getDaysUntilExpiry={getDaysUntilExpiry}
            />
          </div>
        )}

        {currentScreen === 'alerts' && (
          <div className="animate-slide-up">
            <AlertsPage
              items={items}
              getDaysUntilExpiry={getDaysUntilExpiry}
              onEditItem={handleEditItem}
              onDeleteItem={handleDeleteItem}
            />
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <AddItemDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingItem(null);
        }}
        onSave={handleSaveItem}
        editItem={editingItem}
      />

      <Toaster position="top-center" />
    </div>
  );
}

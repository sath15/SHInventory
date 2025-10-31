import { GroceryItem } from "./AddItemDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Plus, Package, AlertTriangle, Clock, TrendingDown, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface DashboardProps {
  items: GroceryItem[];
  onAddItem: () => void;
  onViewInventory: () => void;
  onViewAlerts: () => void;
  getDaysUntilExpiry: (expiryDate: string) => number;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export function Dashboard({ items, onAddItem, onViewInventory, onViewAlerts, getDaysUntilExpiry }: DashboardProps) {
  // Calculate statistics
  const totalItems = items.length;
  const lowStock = items.filter(item => item.quantity <= 2).length;
  const expiredItems = items.filter(item => getDaysUntilExpiry(item.expiryDate) < 0).length;
  const expiringSoon = items.filter(item => {
    const days = getDaysUntilExpiry(item.expiryDate);
    return days >= 0 && days <= 7;
  }).length;

  // Category distribution for pie chart
  const categoryData = items.reduce((acc, item) => {
    const category = item.category;
    const existing = acc.find(c => c.name === category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: category, value: 1 });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  // Expiry timeline data
  const expiryData = [
    { name: 'Expired', count: expiredItems },
    { name: 'Urgent (0-3d)', count: items.filter(i => {
      const days = getDaysUntilExpiry(i.expiryDate);
      return days >= 0 && days <= 3;
    }).length },
    { name: 'Soon (4-7d)', count: items.filter(i => {
      const days = getDaysUntilExpiry(i.expiryDate);
      return days >= 4 && days <= 7;
    }).length },
    { name: 'Fresh (>7d)', count: items.filter(i => getDaysUntilExpiry(i.expiryDate) > 7).length }
  ];

  const stats = [
    {
      title: "Total Items",
      value: totalItems,
      description: "Items in inventory",
      icon: Package,
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      title: "Low Stock",
      value: lowStock,
      description: "Need to restock",
      icon: TrendingDown,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20"
    },
    {
      title: "Expiring Soon",
      value: expiringSoon,
      description: "Within 7 days",
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20"
    },
    {
      title: "Expired",
      value: expiredItems,
      description: "Past expiry date",
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="mb-1">Dashboard</h2>
        <p className="text-muted-foreground">
          Overview of your inventory status
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={stat.title} 
              className="shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">{stat.title}</CardTitle>
                <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center transition-transform duration-300 hover:scale-110`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2 animate-fade-in" style={{ animationDelay: '400ms' }}>
        {/* Expiry Timeline Chart */}
        <Card className="shadow-card hover:shadow-card-hover transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Expiry Timeline
            </CardTitle>
            <CardDescription>Items grouped by expiration status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={expiryData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="name" 
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis 
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution Chart */}
        <Card className="shadow-card hover:shadow-card-hover transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Category Distribution
            </CardTitle>
            <CardDescription>Items by category</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="shadow-card hover:shadow-card-hover transition-all duration-300 animate-fade-in" style={{ animationDelay: '600ms' }}>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button onClick={onAddItem} size="lg" className="ripple">
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
          <Button onClick={onViewInventory} variant="outline" size="lg" className="ripple">
            <Package className="mr-2 h-4 w-4" />
            View Inventory
          </Button>
          <Button 
            onClick={onViewAlerts} 
            variant={expiredItems + expiringSoon > 0 ? "destructive" : "outline"}
            size="lg"
            className={expiredItems + expiringSoon > 0 ? "ripple pulse-glow" : "ripple"}
          >
            <AlertTriangle className="mr-2 h-4 w-4" />
            Alerts {expiredItems + expiringSoon > 0 && `(${expiredItems + expiringSoon})`}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

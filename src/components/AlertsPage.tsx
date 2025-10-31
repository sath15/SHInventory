import { GroceryItem } from "./AddItemDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { AlertTriangle, Clock, TrendingDown, CheckCircle, Package, Calendar } from "lucide-react";
import { getItemIcon, getIconColor, getIconBgColor } from "../utils/getItemIcon";

interface AlertsPageProps {
  items: GroceryItem[];
  getDaysUntilExpiry: (expiryDate: string) => number;
  onEditItem: (item: GroceryItem) => void;
  onDeleteItem: (id: string) => void;
}

type AlertType = 'expired' | 'urgent' | 'low-stock';

interface Alert {
  id: string;
  type: AlertType;
  item: GroceryItem;
  message: string;
  daysUntilExpiry?: number;
}

export function AlertsPage({ items, getDaysUntilExpiry, onEditItem, onDeleteItem }: AlertsPageProps) {
  // Generate alerts
  const alerts: Alert[] = [];

  items.forEach((item) => {
    const days = getDaysUntilExpiry(item.expiryDate);

    // Expired items
    if (days < 0) {
      alerts.push({
        id: `expired-${item.id}`,
        type: 'expired',
        item,
        message: `Expired ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} ago`,
        daysUntilExpiry: days
      });
    }
    // Expiring soon (within 7 days)
    else if (days <= 7) {
      alerts.push({
        id: `urgent-${item.id}`,
        type: 'urgent',
        item,
        message: days === 0 ? 'Expires today' : `Expires in ${days} day${days !== 1 ? 's' : ''}`,
        daysUntilExpiry: days
      });
    }

    // Low stock
    if (item.quantity <= 2) {
      alerts.push({
        id: `low-stock-${item.id}`,
        type: 'low-stock',
        item,
        message: `Only ${item.quantity} ${item.unit} remaining`
      });
    }
  });

  // Sort alerts by priority: expired > urgent > low-stock
  const sortedAlerts = alerts.sort((a, b) => {
    const priorityOrder = { 'expired': 0, 'urgent': 1, 'low-stock': 2 };
    if (a.type !== b.type) {
      return priorityOrder[a.type] - priorityOrder[b.type];
    }
    // Within same type, sort by days until expiry (if applicable)
    if (a.daysUntilExpiry !== undefined && b.daysUntilExpiry !== undefined) {
      return a.daysUntilExpiry - b.daysUntilExpiry;
    }
    return 0;
  });

  const getAlertStyle = (type: AlertType) => {
    switch (type) {
      case 'expired':
        return {
          borderColor: 'border-destructive',
          bgColor: 'bg-orange-50 dark:bg-orange-900/10',
          badgeVariant: 'destructive' as const,
          icon: AlertTriangle,
          iconColor: 'text-destructive'
        };
      case 'urgent':
        return {
          borderColor: 'border-yellow-500',
          bgColor: 'bg-yellow-50 dark:bg-yellow-900/10',
          badgeVariant: 'default' as const,
          icon: Clock,
          iconColor: 'text-yellow-600'
        };
      case 'low-stock':
        return {
          borderColor: 'border-blue-400',
          bgColor: 'bg-blue-50 dark:bg-blue-900/10',
          badgeVariant: 'secondary' as const,
          icon: TrendingDown,
          iconColor: 'text-blue-600'
        };
    }
  };

  const expiredCount = alerts.filter(a => a.type === 'expired').length;
  const urgentCount = alerts.filter(a => a.type === 'urgent').length;
  const lowStockCount = alerts.filter(a => a.type === 'low-stock').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="mb-1">Alerts & Notifications</h2>
        <p className="text-muted-foreground">
          Items requiring your attention
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-destructive shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                <AlertTriangle className="h-4 w-4 text-destructive" />
              </div>
              Expired Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-destructive">{expiredCount}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                <Clock className="h-4 w-4 text-yellow-600" />
              </div>
              Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-yellow-600">{urgentCount}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <TrendingDown className="h-4 w-4 text-blue-600" />
              </div>
              Low Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600">{lowStockCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts List */}
      {sortedAlerts.length > 0 ? (
        <div className="space-y-3">
          {sortedAlerts.map((alert) => {
            const style = getAlertStyle(alert.type);
            const Icon = style.icon;
            const ItemIcon = getItemIcon(alert.item.name, alert.item.category);
            const iconColor = getIconColor(alert.item.category);
            const iconBgColor = getIconBgColor(alert.item.category);
            
            return (
              <Card key={alert.id} className={`${style.borderColor} ${style.bgColor} border-l-4 hover:shadow-md transition-shadow duration-300`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className={`w-20 h-20 rounded-md flex-shrink-0 ${iconBgColor} flex items-center justify-center`}>
                      <ItemIcon className={`h-10 w-10 ${iconColor}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${style.iconColor} flex-shrink-0`} />
                          <h4 className="truncate">{alert.item.name}</h4>
                        </div>
                        <Badge variant={style.badgeVariant} className="flex-shrink-0">
                          {alert.type === 'expired' ? 'Expired' : alert.type === 'urgent' ? 'Urgent' : 'Low Stock'}
                        </Badge>
                      </div>

                      <p className={`text-sm ${style.iconColor} mb-3`}>
                        {alert.message}
                      </p>

                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-3">
                        <div className="flex items-center gap-1">
                          <Package className="h-3 w-3" />
                          <span>{alert.item.quantity} {alert.item.unit}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>Expires: {new Date(alert.item.expiryDate).toLocaleDateString()}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {alert.item.category}
                        </Badge>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEditItem(alert.item)}
                          className="ripple"
                        >
                          Update
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm('Are you sure you want to remove this item?')) {
                              onDeleteItem(alert.item.id);
                            }
                          }}
                          className="ripple"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="mb-2">All Clear!</h3>
            <p className="text-muted-foreground">
              No alerts at the moment. Your inventory is in good shape.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

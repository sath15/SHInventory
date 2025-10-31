import { GroceryItem } from "./AddItemDialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Edit, Trash2, AlertCircle, CheckCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { getItemIcon, getIconColor, getIconBgColor } from "../utils/getItemIcon";

interface InventoryTableProps {
  items: GroceryItem[];
  onEditItem: (item: GroceryItem) => void;
  onDeleteItem: (id: string) => void;
  getDaysUntilExpiry: (expiryDate: string) => number;
}

export function InventoryTable({ items, onEditItem, onDeleteItem, getDaysUntilExpiry }: InventoryTableProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const getExpiryStatus = (expiryDate: string) => {
    const daysLeft = getDaysUntilExpiry(expiryDate);

    if (daysLeft < 0) {
      return { status: 'expired', daysLeft, textColor: 'text-red-600', bgColor: 'bg-red-50 dark:bg-red-900/20' };
    } else if (daysLeft === 0) {
      return { status: 'today', daysLeft, textColor: 'text-red-600', bgColor: 'bg-red-50 dark:bg-red-900/20' };
    } else if (daysLeft <= 3) {
      return { status: 'urgent', daysLeft, textColor: 'text-orange-600', bgColor: 'bg-orange-50 dark:bg-orange-900/20' };
    } else if (daysLeft <= 7) {
      return { status: 'soon', daysLeft, textColor: 'text-yellow-600', bgColor: 'bg-yellow-50 dark:bg-yellow-900/20' };
    } else {
      return { status: 'fresh', daysLeft, textColor: 'text-green-600', bgColor: 'bg-green-50 dark:bg-green-900/20' };
    }
  };

  const getExpiryText = (expiryDate: string) => {
    const status = getExpiryStatus(expiryDate);
    if (status.status === 'expired') {
      return `Expired ${Math.abs(status.daysLeft)} day${Math.abs(status.daysLeft) !== 1 ? 's' : ''} ago`;
    } else if (status.status === 'today') {
      return 'Expires today';
    } else {
      return `${status.daysLeft} day${status.daysLeft !== 1 ? 's' : ''} left`;
    }
  };

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    const category = item.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, GroceryItem[]>);

  // Sort categories alphabetically
  const sortedCategories = Object.keys(groupedItems).sort();

  return (
    <div className="space-y-8">
      {sortedCategories.map((category) => {
        const categoryItems = groupedItems[category];
        // Sort items within category by expiry date
        const sortedItems = [...categoryItems].sort((a, b) => {
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        });

        return (
          <div key={category} className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <h3>{category}</h3>
              <Badge variant="secondary">{categoryItems.length} items</Badge>
            </div>

            <div className="rounded-lg border shadow-card overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px] whitespace-nowrap">Icon</TableHead>
                    <TableHead className="whitespace-nowrap">Item Name</TableHead>
                    <TableHead className="whitespace-nowrap">Quantity</TableHead>
                    <TableHead className="hidden md:table-cell whitespace-nowrap">Location</TableHead>
                    <TableHead className="hidden lg:table-cell whitespace-nowrap">Purchased</TableHead>
                    <TableHead className="hidden sm:table-cell whitespace-nowrap">Expiry Date</TableHead>
                    <TableHead className="whitespace-nowrap">Status</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedItems.map((item) => {
                    const Icon = getItemIcon(item.name, item.category);
                    const iconColor = getIconColor(item.category);
                    const iconBgColor = getIconBgColor(item.category);
                    const expiryStatus = getExpiryStatus(item.expiryDate);

                    return (
                      <TableRow 
                        key={item.id} 
                        className="hover:bg-muted/50 transition-colors animate-fade-in group"
                      >
                        <TableCell>
                          <div className={`w-10 h-10 rounded-lg ${iconBgColor} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                            <Icon className={`h-5 w-5 ${iconColor}`} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="min-w-[120px]">
                            <p className="font-medium whitespace-nowrap">{item.name}</p>
                            {item.notes && (
                              <p className="text-sm text-muted-foreground line-clamp-1">{item.notes}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium whitespace-nowrap">{item.quantity} {item.unit}</span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell whitespace-nowrap">{item.location || '-'}</TableCell>
                        <TableCell className="hidden lg:table-cell text-muted-foreground whitespace-nowrap">
                          {formatDate(item.purchaseDate)}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground whitespace-nowrap">
                          {formatDate(item.expiryDate)}
                        </TableCell>
                        <TableCell>
                          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md ${expiryStatus.bgColor} whitespace-nowrap`}>
                            {expiryStatus.status === 'expired' || expiryStatus.status === 'today' || expiryStatus.status === 'urgent' ? (
                              <AlertCircle className={`h-4 w-4 ${expiryStatus.textColor} flex-shrink-0`} />
                            ) : (
                              <CheckCircle className={`h-4 w-4 ${expiryStatus.textColor} flex-shrink-0`} />
                            )}
                            <span className={`text-sm font-medium ${expiryStatus.textColor}`}>
                              {getExpiryText(item.expiryDate)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onEditItem(item)}
                              className="h-8 w-8 ripple"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onDeleteItem(item.id)}
                              className="h-8 w-8 text-destructive hover:text-destructive ripple"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        );
      })}

      {sortedCategories.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No items in inventory</p>
        </div>
      )}
    </div>
  );
}

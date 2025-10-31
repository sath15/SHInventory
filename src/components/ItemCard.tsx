import { Card, CardContent, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { MoreVertical, Edit, Trash2, MapPin, Calendar, AlertCircle, CheckCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { GroceryItem } from "./AddItemDialog";
import { getItemIcon, getIconColor, getIconBgColor } from "../utils/getItemIcon";

interface ItemCardProps {
  item: GroceryItem;
  onEdit: (item: GroceryItem) => void;
  onDelete: (id: string) => void;
}

export function ItemCard({ item, onEdit, onDelete }: ItemCardProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const getExpiryStatus = () => {
    if (!item.expiryDate) return { status: 'unknown', daysLeft: 0, color: 'bg-gray-500' };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(item.expiryDate);
    expiry.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return { status: 'expired', daysLeft, color: 'bg-red-500', textColor: 'text-red-600' };
    } else if (daysLeft === 0) {
      return { status: 'today', daysLeft, color: 'bg-red-500', textColor: 'text-red-600' };
    } else if (daysLeft <= 3) {
      return { status: 'urgent', daysLeft, color: 'bg-orange-500', textColor: 'text-orange-600' };
    } else if (daysLeft <= 7) {
      return { status: 'soon', daysLeft, color: 'bg-yellow-500', textColor: 'text-yellow-600' };
    } else {
      return { status: 'fresh', daysLeft, color: 'bg-green-500', textColor: 'text-green-600' };
    }
  };

  const expiryStatus = getExpiryStatus();

  const getExpiryText = () => {
    if (expiryStatus.status === 'expired') {
      return `Expired ${Math.abs(expiryStatus.daysLeft)} day${Math.abs(expiryStatus.daysLeft) !== 1 ? 's' : ''} ago`;
    } else if (expiryStatus.status === 'today') {
      return 'Expires today';
    } else {
      return `${expiryStatus.daysLeft} day${expiryStatus.daysLeft !== 1 ? 's' : ''} left`;
    }
  };

  const Icon = getItemIcon(item.name, item.category);
  const iconColor = getIconColor(item.category);
  const iconBgColor = getIconBgColor(item.category);

  return (
    <Card className="overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-2 animate-fade-in group">
      <div className={`relative h-48 overflow-hidden ${iconBgColor} flex items-center justify-center`}>
        <Icon className={`h-24 w-24 ${iconColor} transition-transform duration-500 group-hover:scale-110`} />
        
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="h-8 w-8 ripple">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(item)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(item.id)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Badge className="absolute top-2 left-2 shadow-md">{item.category}</Badge>
        
        {/* Expiry indicator dot */}
        <div className={`absolute bottom-2 left-2 w-3 h-3 rounded-full ${expiryStatus.color} border-2 border-white shadow-md ${expiryStatus.status === 'expired' || expiryStatus.status === 'urgent' ? 'animate-pulse' : ''}`} />
      </div>

      <CardHeader>
        <div className="space-y-1">
          <h3 className="line-clamp-1">{item.name}</h3>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {item.quantity} {item.unit}
            </span>
            {item.location && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="text-sm">{item.location}</span>
              </div>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        {/* Expiry warning - most prominent */}
        <div className={`flex items-center justify-between p-2 rounded-md ${
          expiryStatus.status === 'expired' || expiryStatus.status === 'today' 
            ? 'bg-red-50 border border-red-200' 
            : expiryStatus.status === 'urgent'
            ? 'bg-orange-50 border border-orange-200'
            : expiryStatus.status === 'soon'
            ? 'bg-yellow-50 border border-yellow-200'
            : 'bg-green-50 border border-green-200'
        }`}>
          <div className="flex items-center gap-2">
            {expiryStatus.status === 'expired' || expiryStatus.status === 'today' || expiryStatus.status === 'urgent' ? (
              <AlertCircle className={`h-4 w-4 ${expiryStatus.textColor}`} />
            ) : (
              <CheckCircle className={`h-4 w-4 ${expiryStatus.textColor}`} />
            )}
            <span className={`text-sm ${expiryStatus.textColor}`}>
              {getExpiryText()}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm pt-2 border-t">
          <span className="text-muted-foreground">Expires</span>
          <span>{formatDate(item.expiryDate)}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Purchased
          </span>
          <span>{formatDate(item.purchaseDate)}</span>
        </div>

        {item.notes && (
          <p className="text-sm text-muted-foreground line-clamp-2 pt-2 border-t">
            {item.notes}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

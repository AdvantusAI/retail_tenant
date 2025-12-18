import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AccessControlListProps {
  shares: any[];
  onRemove: (shareId: string) => void;
}

export function AccessControlList({ shares, onRemove }: AccessControlListProps) {
  return (
    <div className="space-y-2">
      {shares.map((share: any) => {
        const sharedUser = share.shared_with_user;
        const fullName = sharedUser?.full_name || sharedUser?.email || 'Usuario';
        const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
        const permissionIcon = share.permission_level === 'edit' ? Edit : Eye;
        const PermissionIcon = permissionIcon;

        return (
          <div
            key={share.id}
            className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50"
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback className="text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm">
                {fullName}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {sharedUser?.email || share.shared_with_user_id}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Compartido el {format(new Date(share.shared_at), 'dd MMM yyyy', { locale: es })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={share.permission_level === 'edit' ? 'default' : 'secondary'}>
                <PermissionIcon className="h-3 w-3 mr-1" />
                {share.permission_level === 'edit' ? 'Editar' : 'Ver'}
              </Badge>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (confirm('¿Revocar acceso a este usuario?')) {
                    onRemove(share.id);
                  }
                }}
              >
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

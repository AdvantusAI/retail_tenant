import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserSelector } from './UserSelector';
import { AccessControlList } from './AccessControlList';
import { Share2, Link2, Users, Eye, Edit, Trash2, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ShareDashboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboardId: string;
  dashboardName: string;
}

export function ShareDashboardDialog({
  open,
  onOpenChange,
  dashboardId,
  dashboardName
}: ShareDashboardDialogProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [permission, setPermission] = useState<'view' | 'edit'>('view');
  const [isPublic, setIsPublic] = useState(false);
  const [publicLinkCopied, setPublicLinkCopied] = useState(false);

  // Fetch current shares
  const { data: shares, isLoading } = useQuery({
    queryKey: ['dashboard-shares', dashboardId],
    queryFn: async () => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('dashboard_shares' as any)
        .select('*')
        .eq('dashboard_id', dashboardId);

      if (error) throw error;

      // Fetch user details separately
      if (data && data.length > 0) {
        const userIds = data.map((s: any) => s.shared_with_user_id);

        // ab_user está en schema public
        const { data: users } = await supabase
          .schema('public' as any)
          .from('ab_user' as any)
          .select('id, first_name, last_name, email, username')
          .in('id', userIds);

        // Merge user data with formatted full_name
        return data.map((share: any) => ({
          ...share,
          shared_with_user: {
            ...users?.find((u: any) => u.id === share.shared_with_user_id),
            full_name: (() => {
              const user = users?.find((u: any) => u.id === share.shared_with_user_id);
              return user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email : 'Usuario';
            })()
          }
        }));
      }

      return data || [];
    },
    enabled: open
  });

  // Share with user mutation
  const shareMutation = useMutation({
    mutationFn: async ({ userId, permissionLevel }: { userId: string; permissionLevel: 'view' | 'edit' }) => {
      const { data, error } = await supabase
        .schema('m8_schema' as any)
        .from('dashboard_shares' as any)
        .insert({
          dashboard_id: dashboardId,
          shared_with_user_id: userId,
          shared_by_user_id: user?.id,
          permission_level: permissionLevel
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Dashboard compartido exitosamente');
      queryClient.invalidateQueries({ queryKey: ['dashboard-shares', dashboardId] });
      setSelectedUserId('');
    },
    onError: (error: any) => {
      toast.error('Error al compartir: ' + error.message);
    }
  });

  // Remove share mutation
  const removeShareMutation = useMutation({
    mutationFn: async (shareId: string) => {
      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('dashboard_shares' as any)
        .delete()
        .eq('id', shareId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Acceso revocado');
      queryClient.invalidateQueries({ queryKey: ['dashboard-shares', dashboardId] });
    }
  });

  // Toggle public mutation
  const togglePublicMutation = useMutation({
    mutationFn: async (isPublic: boolean) => {
      const { error } = await supabase
        .schema('m8_schema' as any)
        .from('user_dashboards' as any)
        .update({ is_public: isPublic })
        .eq('id', dashboardId);

      if (error) throw error;
      return isPublic;
    },
    onSuccess: (isPublic) => {
      setIsPublic(isPublic);
      toast.success(isPublic ? 'Dashboard ahora es público' : 'Dashboard ahora es privado');
      queryClient.invalidateQueries({ queryKey: ['user-dashboards'] });
    }
  });

  const handleShare = () => {
    if (!selectedUserId) {
      toast.error('Selecciona un usuario');
      return;
    }

    shareMutation.mutate({ userId: selectedUserId, permissionLevel: permission });
  };

  const publicLink = `${window.location.origin}/dashboard/public/${dashboardId}`;

  const copyPublicLink = () => {
    navigator.clipboard.writeText(publicLink);
    setPublicLinkCopied(true);
    toast.success('Link copiado al portapapeles');
    setTimeout(() => setPublicLinkCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Compartir Dashboard
          </DialogTitle>
          <DialogDescription>
            Comparte "{dashboardName}" con otros usuarios
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="users" className="mt-4">
          <TabsList className="w-full">
            <TabsTrigger value="users" className="flex-1">
              <Users className="h-4 w-4 mr-2" />
              Usuarios ({shares?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="public" className="flex-1">
              <Link2 className="h-4 w-4 mr-2" />
              Link Público
            </TabsTrigger>
          </TabsList>

          {/* Share with Users Tab */}
          <TabsContent value="users" className="space-y-4">
            {/* Add User Section */}
            <div className="border rounded-lg p-4 space-y-4">
              <Label>Compartir con Usuario</Label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <UserSelector
                    value={selectedUserId}
                    onChange={setSelectedUserId}
                    excludeUserIds={[user?.id || '', ...(shares?.map((s: any) => s.shared_with_user_id) || [])]}
                  />
                </div>
                <Select value={permission} onValueChange={(v: any) => setPermission(v)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="view">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        Ver
                      </div>
                    </SelectItem>
                    <SelectItem value="edit">
                      <div className="flex items-center gap-2">
                        <Edit className="h-4 w-4" />
                        Editar
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleShare} disabled={!selectedUserId || shareMutation.isPending}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartir
                </Button>
              </div>
            </div>

            {/* Access Control List */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-3">Usuarios con Acceso</h3>
              {isLoading ? (
                <div className="text-center py-8 text-gray-400">Cargando...</div>
              ) : shares && shares.length > 0 ? (
                <AccessControlList
                  shares={shares}
                  onRemove={(shareId) => removeShareMutation.mutate(shareId)}
                />
              ) : (
                <div className="text-center py-8 text-gray-400">
                  No has compartido este dashboard aún
                </div>
              )}
            </div>
          </TabsContent>

          {/* Public Link Tab */}
          <TabsContent value="public" className="space-y-4">
            <div className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Dashboard Público</Label>
                  <p className="text-sm text-gray-500 mt-1">
                    Cualquiera con el link puede ver este dashboard
                  </p>
                </div>
                <Switch
                  checked={isPublic}
                  onCheckedChange={(checked) => togglePublicMutation.mutate(checked)}
                />
              </div>

              {isPublic && (
                <div className="space-y-2">
                  <Label>Link Público</Label>
                  <div className="flex gap-2">
                    <Input value={publicLink} readOnly className="font-mono text-sm" />
                    <Button
                      variant="outline"
                      onClick={copyPublicLink}
                      className="gap-2"
                    >
                      {publicLinkCopied ? (
                        <>
                          <Check className="h-4 w-4 text-green-600" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Este link permite ver el dashboard sin autenticación
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

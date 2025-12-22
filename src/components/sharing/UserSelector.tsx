import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, User, Check } from 'lucide-react';

interface UserSelectorProps {
  value: string;
  onChange: (userId: string) => void;
  excludeUserIds?: string[];
}

export function UserSelector({ value, onChange, excludeUserIds = [] }: UserSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Fetch users
  const { data: users, isLoading } = useQuery({
    queryKey: ['users-for-sharing'],
    queryFn: async () => {
      // ab_user está en schema public según la tabla que compartiste
      const { data, error } = await supabase
        .schema('public' as any)
        .from('ab_user' as any)
        .select('id, first_name, last_name, email, username');

      if (error) {
        console.error('Error loading users:', error);
        return [];
      }

      // Transform to expected format
      return (data || []).map((user: any) => ({
        id: user.id,
        full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || user.email,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name
      }));
    }
  });

  // Filter users
  const filteredUsers = users?.filter((user: any) => {
    if (excludeUserIds.includes(user.id)) return false;

    const searchLower = search.toLowerCase();
    const fullName = (user.full_name || '').toLowerCase();
    const email = (user.email || '').toLowerCase();

    return (
      fullName.includes(searchLower) ||
      email.includes(searchLower)
    );
  }) || [];

  const selectedUser = users?.find((u: any) => u.id === value);
  const getInitials = (user: any) => {
    if (user.full_name) {
      return user.full_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="justify-between w-full">
          {selectedUser ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {getInitials(selectedUser)}
                </AvatarFallback>
              </Avatar>
              <span>{selectedUser.full_name || selectedUser.email}</span>
            </div>
          ) : (
            <span className="text-gray-500">Selecciona un usuario...</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-3 border-b">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar usuarios..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        <ScrollArea className="h-64">
          {isLoading ? (
            <div className="p-8 text-center text-gray-400">Cargando usuarios...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              {search ? 'No se encontraron usuarios' : 'No hay usuarios disponibles'}
            </div>
          ) : (
            <div className="p-2">
              {filteredUsers.map((user: any) => {
                const isSelected = value === user.id;

                return (
                  <div
                    key={user.id}
                    className={`flex items-center gap-3 p-2 rounded cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => {
                      onChange(user.id);
                      setIsOpen(false);
                    }}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {getInitials(user)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {user.full_name || user.email}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {user.email}
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-blue-600" />}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

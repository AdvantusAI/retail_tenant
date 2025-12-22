
import { useState, useEffect } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserMenu } from "@/components/UserMenu";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { supabase } from "@/integrations/supabase/client";
import { Clock } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export function Header() {
  const [systemDate, setSystemDate] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("M8 Platform");
  const { theme } = useTheme();

  useEffect(() => {
    fetchSystemDate();
    fetchCompanyConfig();
  }, []);

  const fetchSystemDate = async () => {
    try {
      const { data, error } = await (supabase as any)
        .schema('m8_schema')
        .from('system_config')
        .select('system_date')
        .limit(1)
        .maybeSingle();

      console.log('System date query result:', { data, error });

      if (error) {
        console.error('Error fetching system date:', error);
        throw error;
      }
      
      if (data?.system_date) {
        console.log('Raw system_date from DB:', data.system_date);
        
        // Parse the date correctly to avoid timezone issues
        // Extract date parts directly from the string to avoid timezone conversion
        let date: Date;
        if (data.system_date.includes('T')) {
          // If it has time, parse it
          date = new Date(data.system_date);
        } else {
          // If it's just a date string (YYYY-MM-DD), parse it as local date
          const [year, month, day] = data.system_date.split('-').map(Number);
          console.log('Parsed date parts:', { year, month, day });
          date = new Date(year, month - 1, day); // month is 0-indexed in Date constructor
        }
        
        console.log('Parsed Date object:', date);
        console.log('Date toString:', date.toString());
        console.log('Date toISOString:', date.toISOString());
        
        const formattedDate = date.toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        
        console.log('Formatted date:', formattedDate);
        setSystemDate(formattedDate);
      } else {
        console.warn('No system_date found in data');
      }
    } catch (error) {
      console.error('Error fetching system date:', error);
      // Fallback to current date if system date is not available
      const currentDate = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      console.log('Using fallback date:', currentDate);
      setSystemDate(currentDate);
    }
  };

  const fetchCompanyConfig = async () => {
    try {
      const { data, error } = await (supabase as any)
        .schema('m8_schema')
        .from('company_config' as any)
        .select('company_name')
        .limit(1)
        .single();

      if (error) {
        console.error('Error fetching company config:', error);
        return;
      }

      if (data?.company_name) {
        setCompanyName(data.company_name);
      }
    } catch (error) {
      console.error('Error fetching company config:', error);
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 px-4 ml-0" style={{ backgroundColor: `hsl(var(--primary) / 0.3)` }}>
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold text-gray-900">{companyName}</h1>
      </div>
      <div className="flex items-center gap-4">
        {systemDate && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            
            <span className="text-gray-900 font-semibold">{systemDate}</span>
          </div>
        )}
        <ThemeSwitcher />
        <UserMenu />
      </div>
    </header>
  );
}

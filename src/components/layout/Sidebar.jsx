import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function Sidebar({ links }) {
    const location = useLocation();

    return (
        <aside className="w-64 border-r bg-muted/30 p-4">
            <nav className="space-y-1">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.href;

                    return (
                        <Link
                            key={link.href}
                            to={link.href}
                            className={cn(
                                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                                isActive
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            )}
                        >
                            <Icon className="h-4 w-4" />
                            {link.label}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}

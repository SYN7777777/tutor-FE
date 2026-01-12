import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const alertVariants = {
    default: {
        container: 'bg-background text-foreground border-border',
        icon: Info,
    },
    destructive: {
        container: 'border-destructive/50 text-destructive',
        icon: XCircle,
    },
    success: {
        container: 'border-green-500/50 text-green-700 bg-green-50',
        icon: CheckCircle2,
    },
    warning: {
        container: 'border-yellow-500/50 text-yellow-700 bg-yellow-50',
        icon: AlertCircle,
    },
};

export function Alert({ variant = 'default', title, description, className }) {
    const { container, icon: Icon } = alertVariants[variant];

    return (
        <div className={cn('relative w-full rounded-lg border p-4', container, className)}>
            <div className="flex gap-3">
                <Icon className="h-5 w-5 flex-shrink-0" />
                <div className="flex-1">
                    {title && <h5 className="mb-1 font-medium leading-none tracking-tight">{title}</h5>}
                    {description && <div className="text-sm opacity-90">{description}</div>}
                </div>
            </div>
        </div>
    );
}

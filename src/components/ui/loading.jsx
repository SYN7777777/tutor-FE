import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Spinner({ className, size = 'default' }) {
    const sizes = {
        sm: 'h-4 w-4',
        default: 'h-6 w-6',
        lg: 'h-8 w-8',
    };

    return (
        <Loader2 className={cn('animate-spin text-muted-foreground', sizes[size], className)} />
    );
}

export function LoadingPage() {
    return (
        <div className="flex h-screen items-center justify-center">
            <div className="text-center">
                <Spinner size="lg" />
                <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
            </div>
        </div>
    );
}

export function LoadingButton({ children, loading, ...props }) {
    return (
        <button disabled={loading} {...props}>
            {loading && <Spinner size="sm" className="mr-2" />}
            {children}
        </button>
    );
}

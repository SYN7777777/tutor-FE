import { Outlet } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { LayoutDashboard, Plus, FileText, User } from 'lucide-react';

const parentLinks = [
    { href: '/parent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/parent/post-assignment', label: 'Post Assignment', icon: Plus },
    { href: '/parent/assignments', label: 'My Assignments', icon: FileText },
    { href: '/parent/profile', label: 'Profile', icon: User },
];

export default function ParentLayout() {
    return (
        <div className="flex h-screen flex-col">
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar links={parentLinks} />
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

import { Outlet } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { LayoutDashboard, FileText, User } from 'lucide-react';

const tutorLinks = [
    { href: '/tutor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/tutor/assignments', label: 'My Assignments', icon: FileText },
    { href: '/tutor/profile', label: 'Profile', icon: User },
];

export default function TutorLayout() {
    return (
        <div className="flex h-screen flex-col">
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar links={tutorLinks} />
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

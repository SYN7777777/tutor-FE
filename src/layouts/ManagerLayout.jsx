import { Outlet } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { LayoutDashboard, GraduationCap, FileText, Users } from 'lucide-react';

const managerLinks = [
    { href: '/manager/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/manager/tutors', label: 'Manage Tutors', icon: GraduationCap },
    { href: '/manager/assignments', label: 'Manage Assignments', icon: FileText },
    { href: '/manager/parents', label: 'Manage Parents', icon: Users },
];

export default function ManagerLayout() {
    return (
        <div className="flex h-screen flex-col">
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar links={managerLinks} />
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

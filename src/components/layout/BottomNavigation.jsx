import React from 'react';
import { Home, Calendar, PlusCircle, Settings } from 'lucide-react';

export default function BottomNavigation() {
    const navItems = [
        { icon: Home, label: 'Beranda', href: '#', active: true },
        { icon: Calendar, label: 'Kalender', href: '#' },
        { icon: PlusCircle, label: 'Tambah', href: '#' },
        { icon: Settings, label: 'Pengaturan', href: '#' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 safe-area-bottom">
            <div className="flex justify-around items-center py-3 px-4">
                {navItems.map((item) => (
                    <button
                        key={item.label}
                        className={`flex flex-col items-center space-y-1 transition-colors ${item.active
                                ? 'text-primary-500'
                                : 'text-neutral-400 hover:text-primary-400'
                            }`}
                    >
                        <item.icon size={24} />
                        <span className="text-xs font-medium">{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
}

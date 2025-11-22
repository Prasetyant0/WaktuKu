import React from "react";
import BottomNavigation from './BottomNavigation';

export default function Layout({ children }) {
    return (
        <div className="min-h-screen bg-neutral-50 pb-20">
            <main className="container mx-auto px-4 py-6">
                {children}
            </main>
            <BottomNavigation />
        </div>
    );
}

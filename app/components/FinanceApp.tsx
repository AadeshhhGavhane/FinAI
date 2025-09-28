'use client';

import React, { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';
import TransactionList from './TransactionList';
import InsightsPanel from './InsightsPanel';
import AddPanel from './AddPanel';
import CategoriesPanel from './CategoriesPanel';
import TransactionsPanel from './TransactionsPanel';
import ProfilePanel from './ProfilePanel';
import { useCategories, useTransactions } from '../hooks/useFinance';

export default function FinanceApp() {
  const { categories } = useCategories();
  const { transactions, deleteTransaction, updateTransaction } = useTransactions();
  const [active, setActive] = useState<'insights' | 'add' | 'transactions' | 'categories' | 'profile'>('insights');

  const handleProfileClick = () => {
    if (active === 'profile') {
      setActive('insights'); // Go back to insights when profile is clicked again
    } else {
      setActive('profile'); // Go to profile when clicked
    }
  };

  return (
    <div className="h-screen bg-gray-50 dark:bg-[var(--background)] flex flex-col overflow-hidden">
      <Navbar onProfileClick={handleProfileClick} isProfileActive={active === 'profile'} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar active={active} onChange={setActive} />

        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-8 pb-20 sm:pb-8">
            <div className="max-w-5xl mx-auto">
              {active === 'insights' && <InsightsPanel />}
              {active === 'add' && <AddPanel />}
              {active === 'transactions' && <TransactionsPanel transactions={transactions} categories={categories} onDelete={deleteTransaction} onUpdate={updateTransaction} />}
              {active === 'categories' && <CategoriesPanel />}
              {active === 'profile' && <ProfilePanel />}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav 
        active={active === 'profile' ? 'categories' : active} 
        onChange={(section) => setActive(section)} 
      />
    </div>
  );
}



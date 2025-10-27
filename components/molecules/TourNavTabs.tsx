'use client';

interface TourNavTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function TourNavTabs({ activeTab, onTabChange }: TourNavTabsProps) {
  const tabs = ['Demographics', 'Venues', 'Music Data', 'Monitors', 'Now Playing'];

  return (
    <div className="px-6 py-2" style={{ backgroundColor: '#111111' }}>
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`
              px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 border
              ${
                activeTab === tab
                  ? 'bg-background text-white border-border shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-background/50 border-border/50'
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

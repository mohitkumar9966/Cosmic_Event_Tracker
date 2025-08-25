import React, { useState, useEffect } from 'react';
import { Calendar, Search, Star, Zap, Globe, AlertTriangle, Loader } from 'lucide-react';
import { CosmicEventCard } from './components/CosmicEventCard';
import { DateFilter } from './components/DateFilter';
import { SearchBar } from './components/SearchBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useNASAApi } from './hooks/useNASAApi';
import { formatDate } from './utils/dateUtils';
import type { NeoObject } from './types/nasa';

function App() {
  const [startDate, setStartDate] = useState(formatDate(new Date()));
  const [endDate, setEndDate] = useState(formatDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)));
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDangerous, setFilterDangerous] = useState(false);

  const { data, loading, error, refetch } = useNASAApi(startDate, endDate);

  const filteredObjects = React.useMemo(() => {
    if (!data?.near_earth_objects) return [];
    
    const allObjects: NeoObject[] = Object.values(data.near_earth_objects).flat();
    
    return allObjects.filter(obj => {
      const matchesSearch = obj.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           obj.id.includes(searchTerm);
      const matchesDangerous = !filterDangerous || obj.is_potentially_hazardous_asteroid;
      
      return matchesSearch && matchesDangerous;
    });
  }, [data, searchTerm, filterDangerous]);

  const totalObjects = filteredObjects.length;
  const dangerousObjects = filteredObjects.filter(obj => obj.is_potentially_hazardous_asteroid).length;

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
        {/* Animated Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-20 w-2 h-2 bg-white rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-40 right-32 w-1 h-1 bg-blue-300 rounded-full animate-pulse opacity-40"></div>
          <div className="absolute bottom-32 left-16 w-1.5 h-1.5 bg-purple-300 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute bottom-20 right-20 w-1 h-1 bg-white rounded-full animate-pulse opacity-30"></div>
        </div>

        {/* Header */}
        <header className="relative z-10 bg-black/20 backdrop-blur-md border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Cosmic Event Tracker
                  </h1>
                  <p className="text-slate-300 text-sm">NASA Near Earth Object Monitoring</p>
                </div>
              </div>
              
              <button
                onClick={refetch}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 rounded-lg transition-colors duration-200"
              >
                {loading ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span className="hidden sm:block">Refresh Data</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Controls */}
          <div className="mb-8 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DateFilter
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                filterDangerous={filterDangerous}
                onFilterChange={setFilterDangerous}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="flex items-center space-x-3">
                <Globe className="w-8 h-8 text-blue-400" />
                <div>
                  <p className="text-2xl font-bold">{totalObjects}</p>
                  <p className="text-slate-300 text-sm">Total Objects</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-8 h-8 text-orange-400" />
                <div>
                  <p className="text-2xl font-bold">{dangerousObjects}</p>
                  <p className="text-slate-300 text-sm">Potentially Hazardous</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="flex items-center space-x-3">
                <Calendar className="w-8 h-8 text-purple-400" />
                <div>
                  <p className="text-2xl font-bold">
                    {data ? Object.keys(data.near_earth_objects || {}).length : 0}
                  </p>
                  <p className="text-slate-300 text-sm">Days Tracked</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-400" />
                <p className="text-slate-300">Scanning the cosmos for near-earth objects...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 mb-8">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-6 h-6 text-red-400" />
                <div>
                  <h3 className="font-semibold text-red-400">Unable to Connect to NASA API</h3>
                  <p className="text-red-300 text-sm mt-1">{error}</p>
                  <p className="text-red-300 text-sm mt-2">
                    Note: You'll need a NASA API key to fetch real data. For demo purposes, sample data is displayed below.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cosmic Objects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredObjects.length > 0 ? (
              filteredObjects.map((object) => (
                <CosmicEventCard key={object.id} object={object} />
              ))
            ) : !loading && (
              <div className="col-span-full text-center py-12">
                <Star className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                <h3 className="text-xl font-semibold text-slate-300 mb-2">No cosmic objects found</h3>
                <p className="text-slate-400">
                  Try adjusting your date range or search criteria to discover more cosmic events.
                </p>
              </div>
            )}
          </div>

          {/* Sample Data for Demo */}
          {error && (
            <>
              <div className="mt-12 mb-6">
                <h2 className="text-2xl font-bold mb-2">Sample Cosmic Events</h2>
                <p className="text-slate-300">Demo data showcasing the application's capabilities</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    id: "54016476",
                    name: "(2020 SO)",
                    estimated_diameter: { meters: { estimated_diameter_min: 8, estimated_diameter_max: 18 } },
                    is_potentially_hazardous_asteroid: false,
                    close_approach_data: [{
                      close_approach_date: "2024-01-15",
                      miss_distance: { kilometers: "384400" },
                      relative_velocity: { kilometers_per_hour: "27000" }
                    }]
                  },
                  {
                    id: "2465633",
                    name: "(1999 SF5)",
                    estimated_diameter: { meters: { estimated_diameter_min: 150, estimated_diameter_max: 340 } },
                    is_potentially_hazardous_asteroid: true,
                    close_approach_data: [{
                      close_approach_date: "2024-01-16",
                      miss_distance: { kilometers: "2800000" },
                      relative_velocity: { kilometers_per_hour: "45000" }
                    }]
                  },
                  {
                    id: "3542519",
                    name: "Bennu",
                    estimated_diameter: { meters: { estimated_diameter_min: 250, estimated_diameter_max: 560 } },
                    is_potentially_hazardous_asteroid: true,
                    close_approach_data: [{
                      close_approach_date: "2024-01-17",
                      miss_distance: { kilometers: "1900000" },
                      relative_velocity: { kilometers_per_hour: "32000" }
                    }]
                  }
                ].map((object) => (
                  <CosmicEventCard key={object.id} object={object as NeoObject} />
                ))}
              </div>
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="relative z-10 mt-16 bg-black/20 backdrop-blur-md border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="text-center text-slate-400">
              <p>Powered by NASA's Near Earth Object Web Service</p>
              <p className="text-sm mt-1">Developed by @Mohit kumar </p>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;
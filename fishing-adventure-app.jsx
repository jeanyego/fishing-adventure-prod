import React, { useState, useEffect } from 'react';
import { Fish, MapPin, Camera, Trash2, Plus, X, Map, BarChart3 } from 'lucide-react';

const FishingAdventureApp = () => {
  const [spots, setSpots] = useState([]);
  const [fishCaught, setFishCaught] = useState([]);
  const [activeTab, setActiveTab] = useState('map');
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [showSplash, setShowSplash] = useState(true);
  const [showAddSpot, setShowAddSpot] = useState(false);
  const [showAddFish, setShowAddFish] = useState(false);
  const [newSpot, setNewSpot] = useState({ name: '', notes: '', lat: null, lng: null, image: null });
  const [newFish, setNewFish] = useState({ species: '', weight: '', length: '', spotId: '', image: null, date: new Date().toISOString().split('T')[0] });

  const fishSpecies = [
    'Bass (Largemouth)', 'Bass (Smallmouth)', 'Trout (Rainbow)', 'Trout (Brown)',
    'Salmon', 'Pike', 'Walleye', 'Catfish', 'Crappie', 'Bluegill',
    'Perch', 'Muskie', 'Carp', 'Striped Bass', 'Other'
  ];

  // Splash screen effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Initialize Google Map
  useEffect(() => {
    if (activeTab !== 'map') return;
    
    const initMap = () => {
      const mapElement = document.getElementById('map');
      if (!mapElement || !window.google) return;

      const googleMap = new window.google.maps.Map(mapElement, {
        center: { lat: 40.7128, lng: -74.0060 },
        zoom: 10,
        mapTypeControl: true,
        streetViewControl: false,
      });

      googleMap.addListener('click', (e) => {
        if (showAddSpot) {
          setNewSpot(prev => ({
            ...prev,
            lat: e.latLng.lat(),
            lng: e.latLng.lng()
          }));
        }
      });

      setMap(googleMap);
    };

    if (window.google) {
      initMap();
    } else {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?AIzaSyCGV6wx11sppesCe-pd6jOyJ3i63KJ-c6A`;
      script.async = true;
      script.defer = true;
      script.onload = initMap;
      document.head.appendChild(script);
    }
  }, [showAddSpot, activeTab]);

  // Update markers when spots change
  useEffect(() => {
    if (!map) return;

    markers.forEach(marker => marker.setMap(null));

    const newMarkers = spots.map(spot => {
      const marker = new window.google.maps.Marker({
        position: { lat: spot.lat, lng: spot.lng },
        map: map,
        title: spot.name,
        animation: window.google.maps.Animation.DROP,
      });

      marker.addListener('click', () => {
        setSelectedSpot(spot);
        map.panTo({ lat: spot.lat, lng: spot.lng });
      });

      return marker;
    });

    setMarkers(newMarkers);
  }, [spots, map]);

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'spot') {
          setNewSpot(prev => ({ ...prev, image: reader.result }));
        } else {
          setNewFish(prev => ({ ...prev, image: reader.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addSpot = () => {
    if (newSpot.name && newSpot.lat && newSpot.lng) {
      const spot = {
        id: Date.now(),
        ...newSpot,
        fishCount: 0,
        createdAt: new Date().toISOString()
      };
      setSpots(prev => [...prev, spot]);
      setNewSpot({ name: '', notes: '', lat: null, lng: null, image: null });
      setShowAddSpot(false);
    }
  };

  const addFish = () => {
    if (newFish.species && newFish.spotId) {
      const fish = {
        id: Date.now(),
        ...newFish,
        caughtAt: new Date().toISOString()
      };
      setFishCaught(prev => [...prev, fish]);
      
      setSpots(prev => prev.map(spot => 
        spot.id === parseInt(newFish.spotId) 
          ? { ...spot, fishCount: spot.fishCount + 1 }
          : spot
      ));
      
      setNewFish({ species: '', weight: '', length: '', spotId: '', image: null, date: new Date().toISOString().split('T')[0] });
      setShowAddFish(false);
    }
  };

  const deleteSpot = (id) => {
    setSpots(prev => prev.filter(spot => spot.id !== id));
    setFishCaught(prev => prev.filter(fish => fish.spotId !== id));
    setSelectedSpot(null);
  };

  const deleteFish = (id) => {
    const fish = fishCaught.find(f => f.id === id);
    if (fish) {
      setSpots(prev => prev.map(spot => 
        spot.id === parseInt(fish.spotId)
          ? { ...spot, fishCount: Math.max(0, spot.fishCount - 1) }
          : spot
      ));
    }
    setFishCaught(prev => prev.filter(f => f.id !== id));
  };

  const getSpeciesCount = () => {
    const counts = {};
    fishCaught.forEach(fish => {
      counts[fish.species] = (counts[fish.species] || 0) + 1;
    });
    return counts;
  };

  if (showSplash) {
    return (
      <>
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from { 
              opacity: 0;
              transform: translateY(20px);
            }
            to { 
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-20px); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-in;
          }
          .animate-bounce {
            animation: bounce 2s infinite;
          }
          .animate-slideUp {
            animation: slideUp 0.8s ease-out forwards;
          }
          .animation-delay-200 {
            animation: slideUp 0.8s ease-out 0.2s forwards;
            opacity: 0;
          }
          .animation-delay-400 {
            animation: pulse 1.5s infinite 0.4s;
          }
          .animate-pulse {
            animation: pulse 1.5s infinite;
          }
          .pulse-delay-200 {
            animation: pulse 1.5s infinite 0.2s;
          }
        `}</style>
        <div className="animate-fadeIn" style={{
          position: 'fixed',
          inset: 0,
          background: 'linear-gradient(to bottom right, #1e3a8a, #0e7490, #0f766e)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50
        }}>
          <div style={{ textAlign: 'center', padding: '0 1rem' }}>
            <div className="animate-bounce" style={{ marginBottom: '2rem' }}>
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                padding: '2rem',
                borderRadius: '9999px',
                backdropFilter: 'blur(4px)',
                display: 'inline-block'
              }}>
                <Fish style={{ width: '6rem', height: '6rem', color: 'white', filter: 'drop-shadow(0 25px 25px rgb(0 0 0 / 0.15))' }} />
              </div>
            </div>
            <h1 className="animate-slideUp" style={{
              fontSize: 'clamp(1.5rem, 5vw, 3rem)',
              fontWeight: 'bold',
              color: 'white',
              marginBottom: '1.5rem',
              filter: 'drop-shadow(0 10px 8px rgb(0 0 0 / 0.04))',
              padding: '0 1rem'
            }}>
              Here lies the memories of a fisherman
            </h1>
            <p className="animation-delay-200" style={{
              fontSize: 'clamp(1.25rem, 4vw, 2.25rem)',
              color: '#a5f3fc',
              fontWeight: '600',
              filter: 'drop-shadow(0 4px 3px rgb(0 0 0 / 0.07))',
              padding: '0 1rem'
            }}>
              and his best catch
            </p>
            <div style={{ marginTop: '3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                <div className="animate-pulse" style={{ width: '0.75rem', height: '0.75rem', backgroundColor: 'white', borderRadius: '9999px' }}></div>
                <div className="pulse-delay-200" style={{ width: '0.75rem', height: '0.75rem', backgroundColor: 'white', borderRadius: '9999px' }}></div>
                <div className="animation-delay-400" style={{ width: '0.75rem', height: '0.75rem', backgroundColor: 'white', borderRadius: '9999px' }}></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const tabs = [
    { id: 'map', label: 'Map', icon: Map },
    { id: 'spots', label: 'Spots', icon: MapPin },
    { id: 'catches', label: 'Catches', icon: Fish },
    { id: 'stats', label: 'Stats', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 text-white p-4 sm:p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold flex items-center gap-2 sm:gap-3 drop-shadow-lg">
            <div className="bg-white bg-opacity-20 p-2 sm:p-3 rounded-full backdrop-blur-sm">
              <Fish className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10" />
            </div>
            <span className="truncate">Fishing Adventure Tracker</span>
          </h1>
          <p className="text-blue-50 mt-2 sm:mt-3 text-sm sm:text-base md:text-lg">
            Track your fishing spots, catches, and adventures
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-xl sticky top-0 z-10 border-b-2 border-gray-100">
        <div className="max-w-7xl mx-auto flex gap-1 sm:gap-2 p-2 sm:p-3">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 sm:py-3 md:py-4 px-2 sm:px-4 md:px-6 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm md:text-lg transition-all duration-300 transform flex items-center justify-center gap-1 sm:gap-2 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg scale-105'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:scale-102 hover:shadow-md'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6">
        {/* Map Tab */}
        {activeTab === 'map' && (
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 border border-gray-100">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Fishing Spots Map</h2>
                  <p className="text-gray-500 mt-1 text-sm sm:text-base">Pin your favorite locations</p>
                </div>
                <button
                  onClick={() => setShowAddSpot(!showAddSpot)}
                  className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base ${
                    showAddSpot
                      ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                      : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                  }`}
                >
                  {showAddSpot ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Plus className="w-4 h-4 sm:w-5 sm:h-5" />}
                  {showAddSpot ? 'Cancel' : 'Add Spot'}
                </button>
              </div>
              
              {showAddSpot && (
                <div className="mb-4 sm:mb-6 p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl sm:rounded-2xl border-2 border-blue-300">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    <p className="text-blue-800 font-bold text-sm sm:text-lg">Click on the map to select location</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:gap-4">
                    <input
                      type="text"
                      placeholder="Spot name"
                      value={newSpot.name}
                      onChange={(e) => setNewSpot({ ...newSpot, name: e.target.value })}
                      className="px-4 sm:px-5 py-2 sm:py-3 border-2 border-gray-200 rounded-xl text-sm sm:text-base"
                    />
                    <input
                      type="text"
                      placeholder="Notes (optional)"
                      value={newSpot.notes}
                      onChange={(e) => setNewSpot({ ...newSpot, notes: e.target.value })}
                      className="px-4 sm:px-5 py-2 sm:py-3 border-2 border-gray-200 rounded-xl text-sm sm:text-base"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'spot')}
                      className="px-3 sm:px-5 py-2 sm:py-3 border-2 border-gray-200 rounded-xl text-xs sm:text-sm"
                    />
                    {newSpot.image && <img src={newSpot.image} alt="Preview" className="w-full h-32 sm:h-48 object-cover rounded-xl" />}
                    {newSpot.lat && <p className="text-xs sm:text-sm text-gray-600">📍 {newSpot.lat.toFixed(6)}, {newSpot.lng.toFixed(6)}</p>}
                  </div>
                  <button
                    onClick={addSpot}
                    disabled={!newSpot.name || !newSpot.lat}
                    className="mt-3 sm:mt-4 w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 sm:py-4 rounded-xl font-bold disabled:from-gray-300 disabled:to-gray-400 text-sm sm:text-base"
                  >
                    Save Spot
                  </button>
                </div>
              )}
              
              <div id="map" className="w-full h-64 sm:h-80 md:h-96 rounded-xl sm:rounded-2xl shadow-lg border-2 sm:border-4 border-gray-100"></div>
            </div>

            {selectedSpot && (
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 border border-gray-200">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">{selectedSpot.name}</h3>
                    <p className="text-gray-600 mt-2 text-sm sm:text-lg">{selectedSpot.notes}</p>
                    <div className="flex items-center gap-2 mt-3 bg-blue-50 px-3 sm:px-4 py-2 rounded-lg inline-flex">
                      <Fish className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                      <p className="text-blue-800 font-semibold text-sm sm:text-base">{selectedSpot.fishCount} fish caught</p>
                    </div>
                  </div>
                  <button onClick={() => deleteSpot(selectedSpot.id)} className="text-red-500 bg-red-50 p-2 sm:p-3 rounded-xl ml-2">
                    <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </div>
                {selectedSpot.image && <img src={selectedSpot.image} alt={selectedSpot.name} className="w-full h-48 sm:h-64 md:h-80 object-cover rounded-xl sm:rounded-2xl" />}
              </div>
            )}
          </div>
        )}

        {/* Spots Tab */}
        {activeTab === 'spots' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {spots.map(spot => (
              <div key={spot.id} className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all">
                {spot.image ? (
                  <img src={spot.image} alt={spot.name} className="w-full h-40 sm:h-48 md:h-56 object-cover" />
                ) : (
                  <div className="w-full h-40 sm:h-48 md:h-56 bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                    <MapPin className="w-12 h-12 sm:w-20 sm:h-20 text-white opacity-50" />
                  </div>
                )}
                <div className="p-4 sm:p-5">
                  <div className="flex justify-between mb-3">
                    <h3 className="text-lg sm:text-2xl font-bold text-gray-800 flex-1 mr-2">{spot.name}</h3>
                    <button onClick={() => deleteSpot(spot.id)} className="text-red-500 bg-red-50 p-2 rounded-lg">
                      <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-xl">
                    <Fish className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    <span className="font-semibold text-blue-800 text-xs sm:text-sm">{spot.fishCount} fish caught</span>
                  </div>
                  <button
                    onClick={() => { setActiveTab('map'); setSelectedSpot(spot); map?.panTo({ lat: spot.lat, lng: spot.lng }); }}
                    className="mt-3 w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2 sm:py-3 rounded-xl font-bold text-sm sm:text-base"
                  >
                    View on Map
                  </button>
                </div>
              </div>
            ))}
            {spots.length === 0 && (
              <div className="col-span-full text-center py-12 sm:py-16">
                <div className="bg-gradient-to-br from-blue-100 to-cyan-100 w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MapPin className="w-12 h-12 sm:w-16 sm:h-16 text-blue-500" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-gray-700">No fishing spots yet</p>
              </div>
            )}
          </div>
        )}

        {/* Catches Tab */}
        {activeTab === 'catches' && (
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-4 sm:mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Log a Catch</h2>
                  <p className="text-gray-500 text-sm sm:text-base">Record your fishing success</p>
                </div>
                <button
                  onClick={() => setShowAddFish(!showAddFish)}
                  className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-bold flex items-center justify-center gap-2 text-sm sm:text-base ${
                    showAddFish ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                  }`}
                >
                  {showAddFish ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  {showAddFish ? 'Cancel' : 'Add Catch'}
                </button>
              </div>

              {showAddFish && (
                <div className="grid gap-3 sm:gap-4 p-4 sm:p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-300">
                  <select value={newFish.species} onChange={(e) => setNewFish({ ...newFish, species: e.target.value })} className="px-4 sm:px-5 py-2 sm:py-3 border-2 rounded-xl text-sm sm:text-base">
                    <option value="">Select Species</option>
                    {fishSpecies.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <select value={newFish.spotId} onChange={(e) => setNewFish({ ...newFish, spotId: e.target.value })} className="px-4 sm:px-5 py-2 sm:py-3 border-2 rounded-xl text-sm sm:text-base">
                    <option value="">Select Location</option>
                    {spots.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="number" placeholder="Weight (lbs)" value={newFish.weight} onChange={(e) => setNewFish({ ...newFish, weight: e.target.value })} className="px-4 py-2 sm:py-3 border-2 rounded-xl text-sm sm:text-base" />
                    <input type="number" placeholder="Length (in)" value={newFish.length} onChange={(e) => setNewFish({ ...newFish, length: e.target.value })} className="px-4 py-2 sm:py-3 border-2 rounded-xl text-sm sm:text-base" />
                  </div>
                  <input type="date" value={newFish.date} onChange={(e) => setNewFish({ ...newFish, date: e.target.value })} className="px-4 py-2 sm:py-3 border-2 rounded-xl text-sm sm:text-base" />
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'fish')} className="px-3 py-2 sm:py-3 border-2 rounded-xl text-xs sm:text-sm" />
                  {newFish.image && <img src={newFish.image} alt="Preview" className="w-full h-32 sm:h-48 object-cover rounded-xl" />}
                  <button onClick={addFish} disabled={!newFish.species || !newFish.spotId} className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 sm:py-4 rounded-xl font-bold disabled:from-gray-300 text-sm sm:text-base">
                    Log Catch
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {fishCaught.map(fish => {
                const spot = spots.find(s => s.id === parseInt(fish.spotId));
                return (
                  <div key={fish.id} className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden">
                    {fish.image ? (
                      <img src={fish.image} alt={fish.species} className="w-full h-40 sm:h-56 object-cover" />
                    ) : (
                      <div className="w-full h-40 sm:h-56 bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                        <Fish className="w-12 h-12 sm:w-20 sm:h-20 text-white opacity-50" />
                      </div>
                    )}
                    <div className="p-4 sm:p-5">
                      <div className="flex justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-800">{fish.species}</h3>
                          <p className="text-xs sm:text-sm text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                            {spot?.name || 'Unknown'}
                          </p>
                        </div>
                        <button onClick={() => deleteFish(fish.id)} className="text-red-500 bg-red-50 p-2 rounded-lg">
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>
                      <div className="bg-gray-50 p-2 sm:p-3 rounded-xl space-y-1 text-xs sm:text-sm">
                        {fish.weight && <div className="flex justify-between"><span>Weight:</span><span className="font-semibold">{fish.weight} lbs</span></div>}
                        {fish.length && <div className="flex justify-between"><span>Length:</span><span className="font-semibold">{fish.length} in</span></div>}
                        <div className="flex justify-between"><span>Date:</span><span className="font-semibold">{new Date(fish.date).toLocaleDateString()}</span></div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {fishCaught.length === 0 && (
                <div className="col-span-full text-center py-12 sm:py-16">
                  <div className="bg-gradient-to-br from-green-100 to-emerald-100 w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Fish className="w-12 h-12 sm:w-16 sm:h-16 text-green-500" />
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-gray-700">No catches logged yet</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 border-2 sm:border-4 border-white transform hover:scale-105 transition-all">
                <div className="flex justify-between mb-3">
                  <h3 className="text-base sm:text-lg font-bold">Total Spots</h3>
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <p className="text-4xl sm:text-5xl font-bold">{spots.length}</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 border-2 sm:border-4 border-white transform hover:scale-105 transition-all">
                <div className="flex justify-between mb-3">
                  <h3 className="text-base sm:text-lg font-bold">Total Catches</h3>
                  <Fish className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <p className="text-4xl sm:text-5xl font-bold">{fishCaught.length}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 border-2 sm:border-4 border-white transform hover:scale-105 transition-all">
                <div className="flex justify-between mb-3">
                  <h3 className="text-base sm:text-lg font-bold">Species</h3>
                  <Fish className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <p className="text-4xl sm:text-5xl font-bold">{Object.keys(getSpeciesCount()).length}</p>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 border-2 sm:border-4 border-white transform hover:scale-105 transition-all">
                <div className="flex justify-between mb-3">
                  <h3 className="text-base sm:text-lg font-bold">Days Fished</h3>
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-4xl sm:text-5xl font-bold">
                  {(() => {
                    const uniqueDays = new Set(fishCaught.map(f => f.date)).size;
                    return uniqueDays;
                  })()}
                </p>
                <p className="text-sm sm:text-base mt-2 opacity-90">
                  {(() => {
                    const uniqueDays = new Set(fishCaught.map(f => f.date)).size;
                    const currentYear = new Date().getFullYear();
                    const startOfYear = new Date(currentYear, 0, 1);
                    const today = new Date();
                    const daysInYear = Math.ceil((today - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
                    const percentage = daysInYear > 0 ? ((uniqueDays / daysInYear) * 100).toFixed(1) : 0;
                    return `${percentage}% of ${daysInYear} days`;
                  })()}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-6">Species Breakdown</h2>
              <div className="space-y-3 sm:space-y-4">
                {Object.entries(getSpeciesCount()).sort((a, b) => b[1] - a[1]).map(([species, count], i) => (
                  <div key={species}>
                    <div className="flex justify-between mb-2">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm">{i + 1}</div>
                        <span className="font-bold text-gray-700 text-sm sm:text-lg">{species}</span>
                      </div>
                      <span className="font-bold text-gray-600 text-sm sm:text-lg">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 sm:h-4">
                      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 sm:h-4 rounded-full" style={{ width: `${(count / fishCaught.length) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-6">Top Fishing Spots</h2>
              <div className="space-y-3 sm:space-y-4">
                {spots.filter(s => s.fishCount > 0).sort((a, b) => b.fishCount - a.fishCount).slice(0, 5).map((spot, i) => (
                  <div key={spot.id} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-xl">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl sm:text-2xl ${
                      i === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                      i === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                      i === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                      'bg-gradient-to-br from-blue-400 to-blue-600'
                    }`}>#{i + 1}</div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-base sm:text-lg">{spot.name}</p>
                      <p className="text-xs sm:text-sm text-gray-600">{spot.fishCount} catches</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FishingAdventureApp;

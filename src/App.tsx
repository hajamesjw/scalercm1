import { useState, useCallback, useEffect } from 'react';
import Map from './components/Map';
import FacilityList from './components/FacilityList';
import SearchFilters from './components/SearchFilters';
import { SNFFacility } from './types';
import { searchFacilities } from './services/api';

const STATE_CENTERS: Record<string, { lat: number; lng: number; zoom: number }> = {
  AL: { lat: 32.806671, lng: -86.79113, zoom: 7 },
  AK: { lat: 61.370716, lng: -152.404419, zoom: 4 },
  AZ: { lat: 33.729759, lng: -111.431221, zoom: 7 },
  AR: { lat: 34.969704, lng: -92.373123, zoom: 7 },
  CA: { lat: 36.116203, lng: -119.681564, zoom: 6 },
  CO: { lat: 39.059811, lng: -105.311104, zoom: 7 },
  CT: { lat: 41.597782, lng: -72.755371, zoom: 9 },
  DE: { lat: 39.318523, lng: -75.507141, zoom: 9 },
  FL: { lat: 27.766279, lng: -81.686783, zoom: 6 },
  GA: { lat: 33.040619, lng: -83.643074, zoom: 7 },
  HI: { lat: 21.094318, lng: -157.498337, zoom: 7 },
  ID: { lat: 44.240459, lng: -114.478828, zoom: 6 },
  IL: { lat: 40.349457, lng: -88.986137, zoom: 7 },
  IN: { lat: 39.849426, lng: -86.258278, zoom: 7 },
  IA: { lat: 42.011539, lng: -93.210526, zoom: 7 },
  KS: { lat: 38.5266, lng: -96.726486, zoom: 7 },
  KY: { lat: 37.66814, lng: -84.670067, zoom: 7 },
  LA: { lat: 31.169546, lng: -91.867805, zoom: 7 },
  ME: { lat: 44.693947, lng: -69.381927, zoom: 7 },
  MD: { lat: 39.063946, lng: -76.802101, zoom: 8 },
  MA: { lat: 42.230171, lng: -71.530106, zoom: 8 },
  MI: { lat: 43.326618, lng: -84.536095, zoom: 7 },
  MN: { lat: 45.694454, lng: -93.900192, zoom: 6 },
  MS: { lat: 32.741646, lng: -89.678696, zoom: 7 },
  MO: { lat: 38.456085, lng: -92.288368, zoom: 7 },
  MT: { lat: 46.921925, lng: -110.454353, zoom: 6 },
  NE: { lat: 41.12537, lng: -98.268082, zoom: 7 },
  NV: { lat: 38.313515, lng: -117.055374, zoom: 6 },
  NH: { lat: 43.452492, lng: -71.563896, zoom: 8 },
  NJ: { lat: 40.298904, lng: -74.521011, zoom: 8 },
  NM: { lat: 34.840515, lng: -106.248482, zoom: 7 },
  NY: { lat: 42.165726, lng: -74.948051, zoom: 7 },
  NC: { lat: 35.630066, lng: -79.806419, zoom: 7 },
  ND: { lat: 47.528912, lng: -99.784012, zoom: 7 },
  OH: { lat: 40.388783, lng: -82.764915, zoom: 7 },
  OK: { lat: 35.565342, lng: -96.928917, zoom: 7 },
  OR: { lat: 44.572021, lng: -122.070938, zoom: 7 },
  PA: { lat: 40.590752, lng: -77.209755, zoom: 7 },
  RI: { lat: 41.680893, lng: -71.51178, zoom: 10 },
  SC: { lat: 33.856892, lng: -80.945007, zoom: 7 },
  SD: { lat: 44.299782, lng: -99.438828, zoom: 7 },
  TN: { lat: 35.747845, lng: -86.692345, zoom: 7 },
  TX: { lat: 31.054487, lng: -97.563461, zoom: 6 },
  UT: { lat: 40.150032, lng: -111.862434, zoom: 7 },
  VT: { lat: 44.045876, lng: -72.710686, zoom: 8 },
  VA: { lat: 37.769337, lng: -78.169968, zoom: 7 },
  WA: { lat: 47.400902, lng: -121.490494, zoom: 7 },
  WV: { lat: 38.491226, lng: -80.954453, zoom: 7 },
  WI: { lat: 44.268543, lng: -89.616508, zoom: 7 },
  WY: { lat: 42.755966, lng: -107.30249, zoom: 7 },
  DC: { lat: 38.897438, lng: -77.026817, zoom: 12 },
};

const DEFAULT_CENTER: [number, number] = [39.8283, -98.5795];
const DEFAULT_ZOOM = 4;

export default function App() {
  const [facilities, setFacilities] = useState<SNFFacility[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<SNFFacility | null>(null);
  const [hoveredFacility, setHoveredFacility] = useState<SNFFacility | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [mapZoom, setMapZoom] = useState(DEFAULT_ZOOM);

  // Search filters
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [minRating, setMinRating] = useState(0);

  const handleSearch = useCallback(async () => {
    if (!state && !city) {
      return;
    }

    setLoading(true);
    try {
      const response = await searchFacilities({
        state: state || undefined,
        city: city || undefined,
        minRating: minRating > 0 ? minRating : undefined,
        limit: 500
      });

      // Filter out facilities without valid coordinates
      const validFacilities = response.results.filter(
        (f) => f.latitude && f.longitude && !isNaN(parseFloat(f.latitude)) && !isNaN(parseFloat(f.longitude))
      );

      // Apply client-side rating filter if needed (API might not support it perfectly)
      const filteredFacilities = minRating > 0
        ? validFacilities.filter((f) => parseInt(f.overall_rating) >= minRating)
        : validFacilities;

      setFacilities(filteredFacilities);
      setTotalCount(response.count);
      setSelectedFacility(null);

      // Update map center based on state selection
      if (state && STATE_CENTERS[state]) {
        const { lat, lng, zoom } = STATE_CENTERS[state];
        setMapCenter([lat, lng]);
        setMapZoom(zoom);
      } else if (filteredFacilities.length > 0) {
        // Center on first facility if no state selected
        const first = filteredFacilities[0];
        setMapCenter([parseFloat(first.latitude), parseFloat(first.longitude)]);
        setMapZoom(10);
      }
    } catch (error) {
      console.error('Error fetching facilities:', error);
    } finally {
      setLoading(false);
    }
  }, [state, city, minRating]);

  const handleSelectFacility = useCallback((facility: SNFFacility) => {
    setSelectedFacility(facility);
    const lat = parseFloat(facility.latitude);
    const lng = parseFloat(facility.longitude);
    if (!isNaN(lat) && !isNaN(lng)) {
      setMapCenter([lat, lng]);
      setMapZoom(14);
    }
  }, []);

  const handleHoverFacility = useCallback((facility: SNFFacility | null) => {
    setHoveredFacility(facility);
  }, []);

  // Load initial data for California
  useEffect(() => {
    setState('CA');
    const loadInitial = async () => {
      setLoading(true);
      try {
        const response = await searchFacilities({
          state: 'CA',
          limit: 500
        });
        const validFacilities = response.results.filter(
          (f) => f.latitude && f.longitude && !isNaN(parseFloat(f.latitude)) && !isNaN(parseFloat(f.longitude))
        );
        setFacilities(validFacilities);
        setTotalCount(response.count);
        if (STATE_CENTERS['CA']) {
          const { lat, lng, zoom } = STATE_CENTERS['CA'];
          setMapCenter([lat, lng]);
          setMapZoom(zoom);
        }
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-blue-700 text-white px-6 py-3 shadow-lg">
        <div className="flex items-center gap-3">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <div>
            <h1 className="text-xl font-bold">SNF Finder</h1>
            <p className="text-blue-200 text-xs">Find Skilled Nursing Facilities Near You</p>
          </div>
        </div>
      </header>

      {/* Search Filters */}
      <SearchFilters
        state={state}
        city={city}
        minRating={minRating}
        onStateChange={setState}
        onCityChange={setCity}
        onMinRatingChange={setMinRating}
        onSearch={handleSearch}
        loading={loading}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map - Left Side */}
        <div className="w-1/2 lg:w-3/5 relative">
          <Map
            facilities={facilities}
            selectedId={selectedFacility?.cms_certification_number_ccn || null}
            hoveredId={hoveredFacility?.cms_certification_number_ccn || null}
            onSelect={handleSelectFacility}
            center={mapCenter}
            zoom={mapZoom}
          />
        </div>

        {/* Facility List - Right Side */}
        <div className="w-1/2 lg:w-2/5 bg-gray-50 border-l overflow-hidden">
          <FacilityList
            facilities={facilities}
            selectedId={selectedFacility?.cms_certification_number_ccn || null}
            onSelect={handleSelectFacility}
            onHover={handleHoverFacility}
            loading={loading}
            totalCount={totalCount}
          />
        </div>
      </div>
    </div>
  );
}

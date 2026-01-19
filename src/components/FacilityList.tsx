import { SNFFacility } from '../types';
import FacilityCard from './FacilityCard';

interface FacilityListProps {
  facilities: SNFFacility[];
  selectedId: string | null;
  onSelect: (facility: SNFFacility) => void;
  onHover: (facility: SNFFacility | null) => void;
  loading: boolean;
  totalCount: number;
}

export default function FacilityList({
  facilities,
  selectedId,
  onSelect,
  onHover,
  loading,
  totalCount
}: FacilityListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading facilities...</p>
        </div>
      </div>
    );
  }

  if (facilities.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center p-8">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <p className="text-gray-600 font-medium">No facilities found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your search filters</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">
            {totalCount.toLocaleString()} Facilities
          </h2>
          <span className="text-sm text-gray-500">
            Showing {facilities.length}
          </span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {facilities.map((facility) => (
          <FacilityCard
            key={facility.cms_certification_number_ccn}
            facility={facility}
            isSelected={selectedId === facility.cms_certification_number_ccn}
            onClick={() => onSelect(facility)}
            onMouseEnter={() => onHover(facility)}
            onMouseLeave={() => onHover(null)}
          />
        ))}
      </div>
    </div>
  );
}

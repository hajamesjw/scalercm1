import { SNFFacility } from '../types';
import StarRating from './StarRating';

interface FacilityCardProps {
  facility: SNFFacility;
  isSelected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export default function FacilityCard({
  facility,
  isSelected,
  onClick,
  onMouseEnter,
  onMouseLeave
}: FacilityCardProps) {
  const rating = parseInt(facility.overall_rating) || 0;
  const beds = parseInt(facility.number_of_certified_beds) || 0;
  const avgResidents = parseFloat(facility.average_number_of_residents_per_day) || 0;
  const occupancy = beds > 0 ? Math.round((avgResidents / beds) * 100) : 0;

  const formatPhoneNumber = (phone: string) => {
    if (!phone) return 'N/A';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  return (
    <div
      className={`facility-card bg-white rounded-lg border p-4 cursor-pointer ${
        isSelected ? 'selected border-blue-500 border-2' : 'border-gray-200'
      }`}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 text-sm leading-tight flex-1 pr-2">
          {facility.provider_name}
        </h3>
        <div className="flex flex-col items-end">
          <StarRating rating={rating} size="sm" />
          <span className="text-xs text-gray-500 mt-0.5">
            {rating > 0 ? `${rating}/5` : 'Not rated'}
          </span>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-2">
        {facility.provider_address}
        <br />
        {facility.citytown}, {facility.state} {facility.zip_code}
      </p>

      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
        <div className="bg-gray-50 rounded p-2">
          <span className="text-gray-500 block">Beds</span>
          <span className="font-semibold text-gray-800">{beds}</span>
        </div>
        <div className="bg-gray-50 rounded p-2">
          <span className="text-gray-500 block">Occupancy</span>
          <span className="font-semibold text-gray-800">{occupancy}%</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {parseInt(facility.health_inspection_rating) > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-800">
            Health: {facility.health_inspection_rating}/5
          </span>
        )}
        {parseInt(facility.staffing_rating) > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-green-100 text-green-800">
            Staffing: {facility.staffing_rating}/5
          </span>
        )}
        {parseInt(facility.qm_rating) > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-purple-100 text-purple-800">
            Quality: {facility.qm_rating}/5
          </span>
        )}
      </div>

      <div className="border-t pt-2 flex justify-between items-center text-xs text-gray-500">
        <span>{facility.provider_type}</span>
        <span>{formatPhoneNumber(facility.telephone_number)}</span>
      </div>

      {parseInt(facility.total_number_of_penalties) > 0 && (
        <div className="mt-2 text-xs text-amber-600 flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {facility.total_number_of_penalties} penalties on record
        </div>
      )}
    </div>
  );
}

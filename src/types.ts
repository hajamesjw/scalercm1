export interface SNFFacility {
  provider_name: string;
  provider_address: string;
  citytown: string;
  state: string;
  zip_code: string;
  latitude: string;
  longitude: string;
  cms_certification_number_ccn: string;
  number_of_certified_beds: string;
  average_number_of_residents_per_day: string;
  provider_type: string;
  overall_rating: string;
  health_inspection_rating: string;
  staffing_rating: string;
  qm_rating: string;
  reported_nurse_aide_staffing_hours_per_resident_per_day: string;
  reported_rn_staffing_hours_per_resident_per_day: string;
  reported_lpn_staffing_hours_per_resident_per_day: string;
  total_amount_of_fines_in_dollars: string;
  number_of_fines: string;
  total_number_of_penalties: string;
  automatic_sprinkler_systems_in_all_required_areas: string;
  ownership_type: string;
  provider_resides_in_hospital: string;
  legal_business_name: string;
  telephone_number: string;
}

export interface SearchFilters {
  state: string;
  city: string;
  minRating: number;
  searchQuery: string;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

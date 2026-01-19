import axios from 'axios';
import { SNFFacility } from '../types';

const API_BASE = 'https://data.cms.gov/provider-data/api/1/datastore/query/4pq5-n9py/0';

interface APIResponse {
  results: SNFFacility[];
  count: number;
}

export async function searchFacilities(params: {
  state?: string;
  city?: string;
  limit?: number;
  offset?: number;
  minRating?: number;
}): Promise<APIResponse> {
  const { state, city, limit = 100, offset = 0, minRating } = params;

  const conditions: Array<{ resource: string; property: string; value: string; operator?: string }> = [];

  if (state) {
    conditions.push({
      resource: 't',
      property: 'state',
      value: state.toUpperCase()
    });
  }

  if (city) {
    conditions.push({
      resource: 't',
      property: 'citytown',
      value: city.toUpperCase(),
      operator: 'contains'
    });
  }

  if (minRating && minRating > 0) {
    conditions.push({
      resource: 't',
      property: 'overall_rating',
      value: String(minRating),
      operator: '>='
    });
  }

  const queryParams = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (conditions.length > 0) {
    queryParams.append('conditions', JSON.stringify(conditions));
  }

  const response = await axios.get(`${API_BASE}?${queryParams.toString()}`);

  return {
    results: response.data.results || [],
    count: response.data.count || 0
  };
}

export async function getFacilitiesByState(state: string, limit: number = 500): Promise<SNFFacility[]> {
  const response = await searchFacilities({ state, limit });
  return response.results;
}

export const US_STATES = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
  { code: 'DC', name: 'District of Columbia' },
];

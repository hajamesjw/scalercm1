import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { SNFFacility } from '../types';
import StarRating from './StarRating';

interface MapProps {
  facilities: SNFFacility[];
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (facility: SNFFacility) => void;
  center: [number, number];
  zoom: number;
}

function createMarkerIcon(rating: number, isSelected: boolean, isHovered: boolean): L.DivIcon {
  const ratingClass = `rating-${Math.min(5, Math.max(1, rating || 3))}`;
  const selectedClass = isSelected || isHovered ? 'selected' : '';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div class="custom-marker ${ratingClass} ${selectedClass}">${rating || '?'}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
}

function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  const prevCenter = useRef(center);
  const prevZoom = useRef(zoom);

  useEffect(() => {
    if (prevCenter.current[0] !== center[0] || prevCenter.current[1] !== center[1] || prevZoom.current !== zoom) {
      map.setView(center, zoom, { animate: true });
      prevCenter.current = center;
      prevZoom.current = zoom;
    }
  }, [center, zoom, map]);

  return null;
}

function FacilityMarker({
  facility,
  isSelected,
  isHovered,
  onSelect
}: {
  facility: SNFFacility;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (facility: SNFFacility) => void;
}) {
  const lat = parseFloat(facility.latitude);
  const lng = parseFloat(facility.longitude);
  const rating = parseInt(facility.overall_rating) || 0;

  if (isNaN(lat) || isNaN(lng)) return null;

  return (
    <Marker
      position={[lat, lng]}
      icon={createMarkerIcon(rating, isSelected, isHovered)}
      eventHandlers={{
        click: () => onSelect(facility)
      }}
      zIndexOffset={isSelected || isHovered ? 1000 : 0}
    >
      <Popup>
        <div className="min-w-[200px]">
          <h3 className="font-semibold text-sm mb-1">{facility.provider_name}</h3>
          <p className="text-xs text-gray-600 mb-2">
            {facility.provider_address}<br />
            {facility.citytown}, {facility.state} {facility.zip_code}
          </p>
          <div className="flex items-center gap-2 mb-2">
            <StarRating rating={rating} size="sm" />
            <span className="text-xs text-gray-500">({rating}/5)</span>
          </div>
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Beds:</span>
              <span className="font-medium">{facility.number_of_certified_beds}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Type:</span>
              <span className="font-medium">{facility.provider_type}</span>
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export default function Map({
  facilities,
  selectedId,
  hoveredId,
  onSelect,
  center,
  zoom
}: MapProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="h-full w-full"
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapUpdater center={center} zoom={zoom} />
      {facilities.map((facility) => (
        <FacilityMarker
          key={facility.cms_certification_number_ccn}
          facility={facility}
          isSelected={selectedId === facility.cms_certification_number_ccn}
          isHovered={hoveredId === facility.cms_certification_number_ccn}
          onSelect={onSelect}
        />
      ))}
    </MapContainer>
  );
}

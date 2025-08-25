import type { NeoObject } from '../types/nasa';

export function formatDistance(kilometers: string): string {
  const km = parseFloat(kilometers);
  
  if (km < 1000) {
    return `${km.toFixed(0)} km`;
  } else if (km < 1000000) {
    return `${(km / 1000).toFixed(1)}K km`;
  } else {
    return `${(km / 1000000).toFixed(2)}M km`;
  }
}

export function formatVelocity(kmh: string): string {
  const velocity = parseFloat(kmh);
  return `${velocity.toLocaleString()} km/h`;
}

export function formatDiameter(meters: number): string {
  if (meters < 1000) {
    return `${meters.toFixed(0)}m`;
  } else {
    return `${(meters / 1000).toFixed(2)}km`;
  }
}

export function getDangerLevel(object: NeoObject): {
  label: string;
  percentage: number;
  color: string;
} {
  const approach = object.close_approach_data[0];
  const distance = parseFloat(approach.miss_distance.kilometers);
  const velocity = parseFloat(approach.relative_velocity.kilometers_per_hour);
  const avgDiameter = (
    object.estimated_diameter.meters.estimated_diameter_min +
    object.estimated_diameter.meters.estimated_diameter_max
  ) / 2;

  // Calculate danger score based on multiple factors
  let score = 0;
  
  // Distance factor (closer = more dangerous)
  if (distance < 1000000) score += 40;
  else if (distance < 5000000) score += 25;
  else if (distance < 10000000) score += 15;
  else score += 5;
  
  // Velocity factor
  if (velocity > 100000) score += 25;
  else if (velocity > 50000) score += 15;
  else if (velocity > 25000) score += 10;
  else score += 5;
  
  // Size factor
  if (avgDiameter > 1000) score += 25;
  else if (avgDiameter > 500) score += 15;
  else if (avgDiameter > 100) score += 10;
  else score += 5;
  
  // NASA designation
  if (object.is_potentially_hazardous_asteroid) score += 10;

  if (score >= 80) {
    return { label: 'EXTREME', percentage: score, color: 'bg-red-500' };
  } else if (score >= 60) {
    return { label: 'HIGH', percentage: score, color: 'bg-orange-500' };
  } else if (score >= 40) {
    return { label: 'MODERATE', percentage: score, color: 'bg-yellow-500' };
  } else {
    return { label: 'LOW', percentage: score, color: 'bg-green-500' };
  }
}

export function getRelativeSize(diameter: number): string {
  if (diameter < 10) return 'Small boulder';
  if (diameter < 50) return 'Large boulder';
  if (diameter < 100) return 'Small building';
  if (diameter < 500) return 'City block';
  if (diameter < 1000) return 'Mountain';
  return 'Massive asteroid';
}
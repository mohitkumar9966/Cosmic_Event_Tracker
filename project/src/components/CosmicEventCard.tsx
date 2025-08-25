import React, { useState } from 'react';
import { AlertTriangle, Calendar, Zap, Ruler, Eye, ExternalLink } from 'lucide-react';
import { formatDistance, formatVelocity, getDangerLevel } from '../utils/formatters';
import type { NeoObject } from '../types/nasa';

interface CosmicEventCardProps {
  object: NeoObject;
}

export function CosmicEventCard({ object }: CosmicEventCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const approach = object.close_approach_data[0];
  const dangerLevel = getDangerLevel(object);
  
  const avgDiameter = (
    object.estimated_diameter.meters.estimated_diameter_min +
    object.estimated_diameter.meters.estimated_diameter_max
  ) / 2;

  return (
    <>
      <div className="group relative bg-white/10 backdrop-blur-md rounded-xl border border-white/20 overflow-hidden hover:bg-white/15 transition-all duration-300 hover:scale-105 hover:shadow-2xl">
        {/* Danger Indicator */}
        {object.is_potentially_hazardous_asteroid && (
          <div className="absolute top-4 right-4 z-10">
            <div className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-full">
              <AlertTriangle className="w-3 h-3 text-red-400" />
              <span className="text-xs text-red-400 font-medium">HAZARDOUS</span>
            </div>
          </div>
        )}

        {/* Card Content */}
        <div className="p-6">
          {/* Header */}
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">
              {object.name}
            </h3>
            <p className="text-sm text-slate-400">NEO ID: {object.id}</p>
          </div>

          {/* Key Stats */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-slate-300">Close Approach</span>
              </div>
              <span className="text-sm font-medium text-white">
                {new Date(approach.close_approach_date).toLocaleDateString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Ruler className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-slate-300">Diameter</span>
              </div>
              <span className="text-sm font-medium text-white">
                ~{avgDiameter.toFixed(0)}m
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-slate-300">Velocity</span>
              </div>
              <span className="text-sm font-medium text-white">
                {formatVelocity(approach.relative_velocity.kilometers_per_hour)}
              </span>
            </div>
          </div>

          {/* Danger Level Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-300">Danger Level</span>
              <span className="text-xs font-medium text-white">{dangerLevel.label}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-1000 ${dangerLevel.color}`}
                style={{ width: `${dangerLevel.percentage}%` }}
              ></div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => setShowDetails(true)}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg transition-all duration-200 font-medium"
          >
            <Eye className="w-4 h-4" />
            <span>View Details</span>
          </button>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800/95 backdrop-blur-md rounded-2xl border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">{object.name}</h2>
                  <p className="text-slate-400">Detailed Cosmic Object Information</p>
                </div>
                <button
                  onClick={() => setShowDetails(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <span className="text-2xl text-slate-400 hover:text-white">×</span>
                </button>
              </div>

              {/* Detailed Information */}
              <div className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Basic Information</h3>
                  <div className="bg-white/5 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-300">NEO Reference ID</span>
                      <span className="text-white font-mono">{object.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Absolute Magnitude</span>
                      <span className="text-white">{object.absolute_magnitude_h}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Potentially Hazardous</span>
                      <span className={object.is_potentially_hazardous_asteroid ? "text-red-400" : "text-green-400"}>
                        {object.is_potentially_hazardous_asteroid ? "Yes" : "No"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Size Information */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Size Estimation</h3>
                  <div className="bg-white/5 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Minimum Diameter</span>
                      <span className="text-white">{object.estimated_diameter.meters.estimated_diameter_min.toFixed(1)}m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Maximum Diameter</span>
                      <span className="text-white">{object.estimated_diameter.meters.estimated_diameter_max.toFixed(1)}m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Average Diameter</span>
                      <span className="text-white font-semibold">{avgDiameter.toFixed(1)}m</span>
                    </div>
                  </div>
                </div>

                {/* Close Approach Data */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Close Approach Details</h3>
                  <div className="bg-white/5 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Approach Date</span>
                      <span className="text-white">{new Date(approach.close_approach_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Miss Distance</span>
                      <span className="text-white">{formatDistance(approach.miss_distance.kilometers)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Relative Velocity</span>
                      <span className="text-white">{formatVelocity(approach.relative_velocity.kilometers_per_hour)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Orbiting Body</span>
                      <span className="text-white">{approach.orbiting_body}</span>
                    </div>
                  </div>
                </div>

                {/* NASA JPL Link */}
                <div>
                  <a
                    href={object.nasa_jpl_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 w-full px-4 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 rounded-lg transition-all duration-200 font-medium"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>View on NASA JPL</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
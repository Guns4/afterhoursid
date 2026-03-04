"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Music, 
  Wine, 
  Mic2, 
  Sparkles, 
  Crown,
  Zap,
  Search,
  SlidersHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";

export type Category = "all" | "club" | "lounge" | "ktv" | "bar" | "rooftop" | "exclusive";

interface CategoryItem {
  id: Category;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
}

const categories: CategoryItem[] = [
  { id: "all", label: "All", icon: Search, color: "text-metallic-gold" },
  { id: "club", label: "Club", icon: Music, color: "text-purple-400" },
  { id: "lounge", label: "Lounge", icon: Wine, color: "text-amber-400" },
  { id: "ktv", label: "Karaoke", icon: Mic2, color: "text-pink-400" },
  { id: "bar", label: "Bar", icon: Zap, color: "text-cyan-400" },
  { id: "rooftop", label: "Rooftop", icon: Sparkles, color: "text-blue-400" },
  { id: "exclusive", label: "VIP", icon: Crown, color: "text-metallic-gold" },
];

interface CategoryNavProps {
  selectedCategory: Category;
  onCategoryChange: (category: Category) => void;
  onFilterClick?: () => void;
}

export function CategoryNav({ 
  selectedCategory, 
  onCategoryChange,
  onFilterClick 
}: CategoryNavProps) {
  return (
    <div className="sticky top-16 z-40 bg-[#050505]/95 backdrop-blur-xl border-b border-white/5">
      {/* Category Pills */}
      <div className="flex overflow-x-auto scrollbar-hide py-3 px-4 gap-2">
        {categories.map((category) => {
          const Icon = category.icon;
          const isActive = selectedCategory === category.id;
          
          return (
            <motion.button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-300",
                isActive 
                  ? "bg-metallic-gold/20 border border-metallic-gold/50" 
                  : "bg-white/5 border border-white/10 hover:bg-white/10"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Icon 
                className={cn(
                  "w-4 h-4 transition-colors",
                  isActive ? category.color : "text-gray-400",
                  isActive && "animate-pulse"
                )} 
              />
              <span className={cn(
                "text-sm font-medium transition-colors",
                isActive ? "text-metallic-gold" : "text-gray-400"
              )}>
                {category.label}
              </span>
              
              {/* Active indicator glow */}
              {isActive && (
                <motion.div
                  layoutId="categoryGlow"
                  className="absolute inset-0 rounded-full"
                  style={{
                    boxShadow: "0 0 15px rgba(212, 175, 55, 0.4)",
                  }}
                />
              )}
            </motion.button>
          );
        })}
        
        {/* Filter Button */}
        <motion.button
          onClick={onFilterClick}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <SlidersHorizontal className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-400">Filters</span>
        </motion.button>
      </div>
      
      {/* Neon underline */}
      <motion.div 
        className="h-[1px] bg-gradient-to-r from-transparent via-metallic-gold/50 to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      />
    </div>
  );
}

// Filter Panel Component
interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
}

export interface FilterState {
  categories: string[];
  facilities: string[];
  minRating: number;
  tier: string[];
}

const facilities = [
  "VIP Sofa", "Valet Parking", "Private Room", "Live Music", 
  "DJ", "Outdoor", "Smoking Area", "Food", "Premium Bar"
];

export function FilterPanel({ isOpen, onClose, onApply }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    facilities: [],
    minRating: 0,
    tier: [],
  });

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm pt-20"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-[#121212] rounded-2xl border border-metallic-gold/30 max-w-md w-full mx-4 p-6 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-metallic-gold mb-6">Advanced Filters</h3>
        
        {/* Rating Filter */}
        <div className="mb-6">
          <label className="text-sm text-gray-400 mb-2 block">Minimum Rating</label>
          <div className="flex gap-2">
            {[0, 3, 3.5, 4, 4.5].map((rating) => (
              <button
                key={rating}
                onClick={() => setFilters(f => ({ ...f, minRating: rating }))}
                className={cn(
                  "px-3 py-1 rounded-lg text-sm border transition-all",
                  filters.minRating === rating
                    ? "bg-metallic-gold/20 border-metallic-gold text-metallic-gold"
                    : "border-white/10 text-gray-400 hover:border-white/30"
                )}
              >
                {rating === 0 ? "Any" : `${rating}+`}
              </button>
            ))}
          </div>
        </div>

        {/* Tier Filter */}
        <div className="mb-6">
          <label className="text-sm text-gray-400 mb-2 block">Venue Tier</label>
          <div className="flex flex-wrap gap-2">
            {["free", "silver", "gold", "platinum"].map((t) => (
              <button
                key={t}
                onClick={() => {
                  setFilters(f => ({
                    ...f,
                    tier: f.tier.includes(t) 
                      ? f.tier.filter(tier => tier !== t)
                      : [...f.tier, t]
                  }));
                }}
                className={cn(
                  "px-3 py-1 rounded-lg text-sm border capitalize transition-all",
                  filters.tier.includes(t)
                    ? "bg-metallic-gold/20 border-metallic-gold text-metallic-gold"
                    : "border-white/10 text-gray-400 hover:border-white/30"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Facilities Filter */}
        <div className="mb-6">
          <label className="text-sm text-gray-400 mb-2 block">Facilities</label>
          <div className="flex flex-wrap gap-2">
            {facilities.map((facility) => (
              <button
                key={facility}
                onClick={() => {
                  setFilters(f => ({
                    ...f,
                    facilities: f.facilities.includes(facility)
                      ? f.facilities.filter(fac => fac !== facility)
                      : [...f.facilities, facility]
                  }));
                }}
                className={cn(
                  "px-3 py-1 rounded-lg text-sm border transition-all",
                  filters.facilities.includes(facility)
                    ? "bg-metallic-gold/20 border-metallic-gold text-metallic-gold"
                    : "border-white/10 text-gray-400 hover:border-white/30"
                )}
              >
                {facility}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-8">
          <button
            onClick={() => setFilters({ categories: [], facilities: [], minRating: 0, tier: [] })}
            className="flex-1 px-4 py-2 rounded-xl border border-white/10 text-gray-400 hover:bg-white/5 transition-all"
          >
            Reset
          </button>
          <button
            onClick={handleApply}
            className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-metallic-gold to-yellow-600 text-black font-bold hover:shadow-lg hover:shadow-metallic-gold/30 transition-all"
          >
            Apply Filters
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

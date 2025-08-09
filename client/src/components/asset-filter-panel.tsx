import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Filter, DollarSign, Package, Star } from "lucide-react";

interface Asset {
  name: string;
  description: string;
  price: string;
  priceValue: number;
  url: string;
  category: string;
  essential: boolean;
  alternatives?: Array<{
    name: string;
    price: string;
    priceValue: number;
    url: string;
  }>;
}

interface AssetFilterPanelProps {
  assets: Asset[];
  onFilteredAssetsChange: (filteredAssets: Asset[]) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function AssetFilterPanel({ 
  assets, 
  onFilteredAssetsChange, 
  isOpen, 
  onToggle 
}: AssetFilterPanelProps) {
  const [maxPrice, setMaxPrice] = useState<number[]>([100]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showEssentialOnly, setShowEssentialOnly] = useState(false);
  const [showFreeOnly, setShowFreeOnly] = useState(false);

  const categories = Array.from(new Set(assets.map(asset => asset.category)));
  const maxAssetPrice = Math.max(...assets.map(asset => asset.priceValue), 100);

  const applyFilters = () => {
    const filtered = assets.filter(asset => {
      const priceFilter = asset.priceValue <= maxPrice[0];
      const categoryFilter = selectedCategories.length === 0 || selectedCategories.includes(asset.category);
      const essentialFilter = !showEssentialOnly || asset.essential;
      const freeFilter = !showFreeOnly || asset.priceValue === 0;
      
      return priceFilter && categoryFilter && essentialFilter && freeFilter;
    });
    
    onFilteredAssetsChange(filtered);
  };

  const resetFilters = () => {
    setMaxPrice([maxAssetPrice]);
    setSelectedCategories([]);
    setShowEssentialOnly(false);
    setShowFreeOnly(false);
    onFilteredAssetsChange(assets);
  };

  const totalCost = assets
    .filter(asset => asset.essential)
    .reduce((sum, asset) => sum + asset.priceValue, 0);

  const filteredCost = assets
    .filter(asset => {
      const priceFilter = asset.priceValue <= maxPrice[0];
      const categoryFilter = selectedCategories.length === 0 || selectedCategories.includes(asset.category);
      const essentialFilter = !showEssentialOnly || asset.essential;
      const freeFilter = !showFreeOnly || asset.priceValue === 0;
      return priceFilter && categoryFilter && essentialFilter && freeFilter;
    })
    .reduce((sum, asset) => sum + asset.priceValue, 0);

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={onToggle}
        className="flex items-center space-x-2"
        data-testid="button-toggle-filters"
      >
        <Filter className="w-4 h-4" />
        <span>Filter Assets</span>
        <Badge variant="secondary">{assets.length}</Badge>
      </Button>
    );
  }

  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center space-x-2">
            <Filter className="w-5 h-5 text-blue-600" />
            <span>Asset Filters</span>
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onToggle} data-testid="button-close-filters">
            ×
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Budget Summary */}
        <div className="bg-slate-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700">Budget Overview</span>
            <DollarSign className="w-4 h-4 text-green-600" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>Essential Assets:</span>
              <span className="font-medium">${totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Filtered Total:</span>
              <span className="font-medium text-blue-600">${filteredCost.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Price Range */}
        <div>
          <Label className="text-sm font-medium mb-3 block">
            Max Price: ${maxPrice[0]}
          </Label>
          <Slider
            value={maxPrice}
            onValueChange={(value) => {
              setMaxPrice(value);
              applyFilters();
            }}
            max={maxAssetPrice}
            step={5}
            className="w-full"
            data-testid="slider-max-price"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>Free</span>
            <span>${maxAssetPrice}</span>
          </div>
        </div>

        {/* Quick Filters */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Quick Filters</Label>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="free-only"
                checked={showFreeOnly}
                onCheckedChange={(checked) => {
                  setShowFreeOnly(checked as boolean);
                  applyFilters();
                }}
                data-testid="checkbox-free-only"
              />
              <Label htmlFor="free-only" className="text-sm">Free assets only</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="essential-only"
                checked={showEssentialOnly}
                onCheckedChange={(checked) => {
                  setShowEssentialOnly(checked as boolean);
                  applyFilters();
                }}
                data-testid="checkbox-essential-only"
              />
              <Label htmlFor="essential-only" className="text-sm flex items-center space-x-1">
                <span>Essential assets only</span>
                <Star className="w-3 h-3 text-orange-500" />
              </Label>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Categories</Label>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((category) => (
              <div key={category} className="flex items-center space-x-2">
                <Checkbox
                  id={`category-${category}`}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedCategories([...selectedCategories, category]);
                    } else {
                      setSelectedCategories(selectedCategories.filter(c => c !== category));
                    }
                    applyFilters();
                  }}
                  data-testid={`checkbox-category-${category}`}
                />
                <Label htmlFor={`category-${category}`} className="text-sm capitalize">
                  {category}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-4 border-t border-slate-200">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={resetFilters}
            data-testid="button-reset-filters"
          >
            Reset All
          </Button>
          <Button 
            size="sm" 
            onClick={applyFilters}
            data-testid="button-apply-filters"
          >
            Apply Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
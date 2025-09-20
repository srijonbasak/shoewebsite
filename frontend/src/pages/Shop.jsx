import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import api from '../utils/api'
import { useCart } from '../contexts/CartContext'
import { 
  Filter, 
  Grid, 
  List, 
  Star, 
  ShoppingCart, 
  Heart,
  ChevronDown,
  X
} from 'lucide-react'
import toast from 'react-hot-toast'

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState('grid')
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedColors, setSelectedColors] = useState([])
  const { addToCart } = useCart()

  // Get current filters from URL
  const currentPage = parseInt(searchParams.get('page')) || 1
  const currentCategory = searchParams.get('category') || ''
  const currentGender = searchParams.get('gender') || ''
  const currentCondition = searchParams.get('condition') || ''
  const currentMinPrice = searchParams.get('minPrice') || ''
  const currentMaxPrice = searchParams.get('maxPrice') || ''
  const currentBrand = searchParams.get('brand') || ''
  const currentSearch = searchParams.get('search') || ''
  const currentSort = searchParams.get('sortBy') || 'createdAt'
  const currentSortOrder = searchParams.get('sortOrder') || 'desc'

  // Fetch shoes with current filters
  const { data: shoesData, isLoading } = useQuery(
    ['shoes', currentPage, currentCategory, currentGender, currentCondition, currentMinPrice, currentMaxPrice, currentBrand, currentSearch, currentSort, currentSortOrder],
    () => {
      const params = new URLSearchParams({
        page: currentPage,
        limit: 12,
        sortBy: currentSort,
        sortOrder: currentSortOrder
      })
      
      if (currentCategory) params.append('category', currentCategory)
      if (currentGender) params.append('gender', currentGender)
      if (currentCondition) params.append('condition', currentCondition)
      if (currentMinPrice) params.append('minPrice', currentMinPrice)
      if (currentMaxPrice) params.append('maxPrice', currentMaxPrice)
      if (currentBrand) params.append('brand', currentBrand)
      if (currentSearch) params.append('search', currentSearch)

      return api.get(`/shoes?${params}`).then(res => res.data)
    }
  )

  // Fetch filter options
  const { data: categories } = useQuery('categories', () => 
    api.get('/shoes/categories').then(res => res.data)
  )
  const { data: brands } = useQuery('brands', () => 
    api.get('/shoes/brands').then(res => res.data)
  )

  const shoes = shoesData?.shoes || []
  const totalPages = shoesData?.totalPages || 1

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams(searchParams)
    
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
    })
    
    // Reset to page 1 when filters change
    params.delete('page')
    setSearchParams(params)
  }

  const handleAddToCart = async (shoeId, size) => {
    if (!size) {
      toast.error('Please select a size')
      return
    }
    await addToCart(shoeId, 1, size)
  }

  const sizes = ['6', '7', '8', '9', '10', '11', '12', '13']
  const colors = [
    { name: 'Black', hex: '#000000' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Red', hex: '#EF4444' },
    { name: 'Blue', hex: '#3B82F6' },
    { name: 'Green', hex: '#10B981' },
    { name: 'Yellow', hex: '#F59E0B' },
    { name: 'Gray', hex: '#6B7280' },
    { name: 'Brown', hex: '#8B4513' }
  ]

  const conditions = ['new', 'used', 'refurbished']
  const genders = ['men', 'women', 'unisex']

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Filters</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden p-1 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search
                </label>
                <input
                  type="text"
                  placeholder="Search shoes..."
                  value={currentSearch}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="input w-full"
                />
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={currentCategory}
                  onChange={(e) => updateFilters({ category: e.target.value })}
                  className="input w-full"
                >
                  <option value="">All Categories</option>
                  {categories?.map((category) => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gender */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <div className="space-y-2">
                  {genders.map((gender) => (
                    <label key={gender} className="flex items-center">
                      <input
                        type="radio"
                        name="gender"
                        value={gender}
                        checked={currentGender === gender}
                        onChange={(e) => updateFilters({ gender: e.target.value })}
                        className="mr-2"
                      />
                      <span className="text-sm capitalize">{gender}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Condition */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Condition
                </label>
                <div className="space-y-2">
                  {conditions.map((condition) => (
                    <label key={condition} className="flex items-center">
                      <input
                        type="radio"
                        name="condition"
                        value={condition}
                        checked={currentCondition === condition}
                        onChange={(e) => updateFilters({ condition: e.target.value })}
                        className="mr-2"
                      />
                      <span className="text-sm capitalize">{condition}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={currentMinPrice}
                    onChange={(e) => updateFilters({ minPrice: e.target.value })}
                    className="input text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={currentMaxPrice}
                    onChange={(e) => updateFilters({ maxPrice: e.target.value })}
                    className="input text-sm"
                  />
                </div>
              </div>

              {/* Brand */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brand
                </label>
                <select
                  value={currentBrand}
                  onChange={(e) => updateFilters({ brand: e.target.value })}
                  className="input w-full"
                >
                  <option value="">All Brands</option>
                  {brands?.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clear Filters */}
              <button
                onClick={() => setSearchParams({})}
                className="w-full btn btn-outline btn-sm"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Shop Shoes</h1>
                  <p className="text-gray-600">
                    {shoesData?.total || 0} products found
                  </p>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* Sort */}
                  <select
                    value={`${currentSort}-${currentSortOrder}`}
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-')
                      updateFilters({ sortBy, sortOrder })
                    }}
                    className="input"
                  >
                    <option value="createdAt-desc">Newest First</option>
                    <option value="createdAt-asc">Oldest First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating-desc">Highest Rated</option>
                    <option value="name-asc">Name: A to Z</option>
                    <option value="name-desc">Name: Z to A</option>
                  </select>

                  {/* View Mode */}
                  <div className="flex border border-gray-300 rounded-lg">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-primary-600'}`}
                    >
                      <Grid className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-primary-600'}`}
                    >
                      <List className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Mobile Filter Button */}
                  <button
                    onClick={() => setShowFilters(true)}
                    className="lg:hidden btn btn-outline btn-sm flex items-center"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                  </button>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                {[...Array(12)].map((_, index) => (
                  <div key={index} className="card animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-t-lg" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-6 bg-gray-200 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : shoes.length > 0 ? (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                {shoes.map((shoe) => (
                  <div key={shoe._id} className="group card hover:shadow-lg transition-shadow">
                    <Link to={`/product/${shoe._id}`} className="block">
                      <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                        {shoe.images?.[0] ? (
                          <img
                            src={shoe.images[0]}
                            alt={shoe.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-4xl">👟</span>
                          </div>
                        )}
                      </div>
                    </Link>
                    
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                            {shoe.name}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">{shoe.brand}</p>
                        </div>
                        <button className="p-1 text-gray-400 hover:text-red-500">
                          <Heart className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600">
                            {shoe.rating?.toFixed(1) || '0.0'}
                          </span>
                        </div>
                        <span className="font-bold text-lg text-primary-600">
                          ${shoe.price}
                        </span>
                      </div>

                      {/* Size Selection */}
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Size
                        </label>
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              handleAddToCart(shoe._id, e.target.value)
                            }
                          }}
                          className="input w-full text-sm"
                        >
                          <option value="">Select Size</option>
                          {shoe.sizes?.map((size) => (
                            <option 
                              key={size.size} 
                              value={size.size}
                              disabled={size.stock === 0}
                            >
                              {size.size} {size.stock === 0 ? '(Out of Stock)' : `(${size.stock} available)`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        onClick={() => {
                          const firstAvailableSize = shoe.sizes?.find(s => s.stock > 0)?.size
                          if (firstAvailableSize) {
                            handleAddToCart(shoe._id, firstAvailableSize)
                          } else {
                            toast.error('This shoe is out of stock')
                          }
                        }}
                        className="w-full btn btn-primary btn-sm flex items-center justify-center"
                        disabled={!shoe.sizes?.some(s => s.stock > 0)}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">👟</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No shoes found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
                <button
                  onClick={() => setSearchParams({})}
                  className="btn btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => updateFilters({ page: currentPage - 1 })}
                    disabled={currentPage === 1}
                    className="btn btn-outline btn-sm disabled:opacity-50"
                  >
                    Previous
                  </button>
                  
                  {[...Array(totalPages)].map((_, index) => {
                    const page = index + 1
                    const isCurrentPage = page === currentPage
                    
                    return (
                      <button
                        key={page}
                        onClick={() => updateFilters({ page })}
                        className={`btn btn-sm ${isCurrentPage ? 'btn-primary' : 'btn-outline'}`}
                      >
                        {page}
                      </button>
                    )
                  })}
                  
                  <button
                    onClick={() => updateFilters({ page: currentPage + 1 })}
                    disabled={currentPage === totalPages}
                    className="btn btn-outline btn-sm disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Shop

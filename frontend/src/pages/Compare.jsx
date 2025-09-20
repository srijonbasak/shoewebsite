import { useState } from 'react'
import { useQuery } from 'react-query'
import api from '../utils/api'
import { X, Plus, ShoppingCart } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import toast from 'react-hot-toast'

const Compare = () => {
  const [compareList, setCompareList] = useState([])
  const { addToCart } = useCart()

  const { data: shoes } = useQuery(
    'compare-shoes',
    () => api.get('/shoes?limit=20').then(res => res.data.shoes)
  )

  const addToCompare = (shoe) => {
    if (compareList.length >= 4) {
      toast.error('You can compare up to 4 shoes at once')
      return
    }
    if (compareList.find(item => item._id === shoe._id)) {
      toast.error('This shoe is already in your comparison')
      return
    }
    setCompareList([...compareList, shoe])
    toast.success('Added to comparison')
  }

  const removeFromCompare = (shoeId) => {
    setCompareList(compareList.filter(item => item._id !== shoeId))
  }

  const clearCompare = () => {
    setCompareList([])
  }

  const handleAddToCart = async (shoeId, size) => {
    if (!size) {
      toast.error('Please select a size')
      return
    }
    await addToCart(shoeId, 1, size)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Compare Shoes</h1>
          <p className="text-gray-600">Compare up to 4 shoes side by side</p>
        </div>

        {compareList.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No shoes to compare</h2>
              <p className="text-gray-600 mb-6">Add shoes to your comparison list to see them side by side.</p>
              
              {/* Available Shoes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {shoes?.slice(0, 8).map((shoe) => (
                  <div key={shoe._id} className="group card hover:shadow-md transition-shadow">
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
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                        {shoe.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">{shoe.brand}</p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-primary-600">${shoe.price}</span>
                        <button
                          onClick={() => addToCompare(shoe)}
                          className="btn btn-outline btn-sm flex items-center"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Compare
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Comparison Table */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Feature</th>
                      {compareList.map((shoe) => (
                        <th key={shoe._id} className="px-6 py-4 text-center">
                          <div className="flex flex-col items-center">
                            <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden mb-2">
                              {shoe.images?.[0] ? (
                                <img
                                  src={shoe.images[0]}
                                  alt={shoe.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-2xl">👟</span>
                                </div>
                              )}
                            </div>
                            <h3 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-2">
                              {shoe.name}
                            </h3>
                            <p className="text-xs text-gray-600 mb-2">{shoe.brand}</p>
                            <button
                              onClick={() => removeFromCompare(shoe._id)}
                              className="p-1 text-gray-400 hover:text-red-500"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Price</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900">
                          ${shoe.price}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Category</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900 capitalize">
                          {shoe.category}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Gender</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900 capitalize">
                          {shoe.gender}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Condition</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900 capitalize">
                          {shoe.condition}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Rating</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900">
                          {shoe.rating?.toFixed(1) || '0.0'} ⭐
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Available Sizes</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900">
                          <div className="flex flex-wrap justify-center gap-1">
                            {shoe.sizes?.slice(0, 5).map((size) => (
                              <span key={size.size} className="px-2 py-1 bg-gray-100 rounded text-xs">
                                {size.size}
                              </span>
                            ))}
                            {shoe.sizes?.length > 5 && (
                              <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                                +{shoe.sizes.length - 5}
                              </span>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Colors</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center text-sm text-gray-900">
                          <div className="flex justify-center gap-1">
                            {shoe.colors?.slice(0, 3).map((color, index) => (
                              <div
                                key={index}
                                className="w-4 h-4 rounded-full border border-gray-300"
                                style={{ backgroundColor: color.hex }}
                              />
                            ))}
                            {shoe.colors?.length > 3 && (
                              <span className="text-xs text-gray-500">+{shoe.colors.length - 3}</span>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">Actions</td>
                      {compareList.map((shoe) => (
                        <td key={shoe._id} className="px-6 py-4 text-center">
                          <div className="space-y-2">
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleAddToCart(shoe._id, e.target.value)
                                }
                              }}
                              className="input text-xs w-full"
                            >
                              <option value="">Select Size</option>
                              {shoe.sizes?.map((size) => (
                                <option key={size.size} value={size.size}>
                                  {size.size}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => {
                                const firstSize = shoe.sizes?.[0]?.size
                                if (firstSize) {
                                  handleAddToCart(shoe._id, firstSize)
                                }
                              }}
                              className="w-full btn btn-primary btn-sm flex items-center justify-center"
                            >
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              Add to Cart
                            </button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center">
              <button
                onClick={clearCompare}
                className="btn btn-outline"
              >
                Clear All
              </button>
              <p className="text-sm text-gray-600">
                {compareList.length} of 4 shoes selected
              </p>
            </div>

            {/* More Shoes to Compare */}
            {compareList.length < 4 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add More Shoes</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                  {shoes?.filter(shoe => !compareList.find(item => item._id === shoe._id)).slice(0, 6).map((shoe) => (
                    <div key={shoe._id} className="group card hover:shadow-md transition-shadow">
                      <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                        {shoe.images?.[0] ? (
                          <img
                            src={shoe.images[0]}
                            alt={shoe.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-2xl">👟</span>
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <h4 className="font-medium text-sm text-gray-900 mb-1 line-clamp-2">
                          {shoe.name}
                        </h4>
                        <p className="text-xs text-gray-600 mb-2">{shoe.brand}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-primary-600">${shoe.price}</span>
                          <button
                            onClick={() => addToCompare(shoe)}
                            className="btn btn-outline btn-xs"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Compare

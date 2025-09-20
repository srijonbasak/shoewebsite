import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import api from '../utils/api'
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  Package,
  Users,
  DollarSign,
  BarChart3,
  Download
} from 'lucide-react'
import toast from 'react-hot-toast'

const ShopDashboard = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingShoe, setEditingShoe] = useState(null)
  const [form, setForm] = useState({ name: '', brand: '', description: '', price: 0, category: 'sneakers', gender: 'unisex', condition: 'new', sizes: [{ size: '9', stock: 10 }], colors: [{ name: 'Default', hex: '#000000' }], images: [] })
  const [uploading, setUploading] = useState(false)

  const { data: shoes, isLoading } = useQuery(
    'shop-shoes',
    () => api.get('/shoes/mine').then(res => res.data.shoes),
    { enabled: user?.role === 'shop' }
  )

  const { data: stats } = useQuery(
    'shop-stats',
    () => api.get('/shoes/shop-stats').then(res => res.data),
    { enabled: user?.role === 'shop' }
  )

  const { data: orders, isLoading: isLoadingOrders } = useQuery(
    'shop-orders',
    () => api.get('/orders/shop').then(res => res.data),
    { enabled: user?.role === 'shop' }
  )

  const deleteShoeMutation = useMutation(
    (shoeId) => api.delete(`/shoes/${shoeId}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('shop-shoes')
        toast.success('Shoe deleted successfully')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete shoe')
      }
    }
  )

  const createShoeMutation = useMutation(
    () => api.post('/shoes', form),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('shop-shoes')
        setShowAddForm(false)
        setForm({ name: '', brand: '', description: '', price: 0, category: 'sneakers', gender: 'unisex', condition: 'new', sizes: [{ size: '9', stock: 10 }], colors: [{ name: 'Default', hex: '#000000' }], images: [] })
        toast.success('Shoe added successfully')
      },
      onError: (error) => {
        const apiMsg = error.response?.data?.message
        const firstValidation = error.response?.data?.errors?.[0]?.msg
        toast.error(firstValidation || apiMsg || 'Failed to add shoe')
      }
    }
  )

  const updateOrderStatusMutation = useMutation(
    ({ orderId, status }) => api.patch(`/orders/shop/${orderId}/status`, { status }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('shop-orders')
        toast.success('Order status updated')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update order status')
      }
    }
  )

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const data = new FormData()
      data.append('file', file)
      const res = await api.post('/uploads/image', data, { headers: { 'Content-Type': 'multipart/form-data' } })
      setForm(prev => ({ ...prev, images: [...prev.images, res.data.url] }))
    } catch (err) {
      toast.error('Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteShoe = (shoeId) => {
    if (window.confirm('Are you sure you want to delete this shoe?')) {
      deleteShoeMutation.mutate(shoeId)
    }
  }

  if (user?.role !== 'shop') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">You need to be a shop owner to access this page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shop Dashboard</h1>
          <p className="text-gray-600">Manage your shoe inventory and shop settings</p>
        </div>



        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-semibold text-gray-900">{shoes?.length || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Sales</p>
                <p className="text-2xl font-semibold text-gray-900">${stats?.totalSales || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Customers</p>
                <p className="text-2xl font-semibold text-gray-900">{stats?.customers || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-semibold text-gray-900">${stats?.monthlySales || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Product Management</h2>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn-primary flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Shoe
            </button>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading products...</p>
            </div>
          ) : shoes?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {shoes.map((shoe) => (
                    <tr key={shoe._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                            {shoe.images?.[0] ? (
                              <img
                                src={shoe.images[0]}
                                alt={shoe.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <span className="text-lg">👟</span>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{shoe.name}</div>
                            <div className="text-sm text-gray-500">{shoe.brand}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800 capitalize">
                          {shoe.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${shoe.price}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {shoe.sizes?.reduce((total, size) => total + size.stock, 0) || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${shoe.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                          }`}>
                          {shoe.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setEditingShoe(shoe)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteShoe(shoe._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No products yet</h3>
              <p className="text-gray-600 mb-4">Start by adding your first shoe to your inventory.</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="btn btn-primary"
              >
                Add Your First Shoe
              </button>
            </div>
          )}
        </div>

        {/* Shop Orders */}
        <div className="bg-white rounded-lg shadow-sm mt-8">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
            </div>
            {isLoadingOrders ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading orders...</p>
              </div>
            ) : orders?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map(order => {
                      const shopItems = order.shopItems || order.items || []
                      const totalForShop = typeof order.shopTotal === 'number'
                        ? order.shopTotal
                        : shopItems.reduce((sum, item) => sum + ((Number(item?.price) || 0) * (Number(item?.quantity) || 0)), 0)
                      return (
                        <tr key={order._id}>
                          <td className="px-6 py-4 text-sm text-gray-900">#{order._id.slice(-6)}</td>
                          <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {shopItems.map((it, idx) => (
                              <div key={idx}>{it.shoe?.brand} {it.shoe?.name} x {it.quantity} (size {it.size})</div>
                            ))}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">${totalForShop.toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <select
                              className="input"
                              value={order.orderStatus}
                              onChange={(e) => updateOrderStatusMutation.mutate({ orderId: order._id, status: e.target.value })}
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <button
                              onClick={async () => {
                                try {
                                  const res = await api.get(`/orders/shop/${order._id}/invoice`, { responseType: 'blob' })
                                  const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
                                  const link = document.createElement('a')
                                  link.href = url
                                  link.download = `invoice-${order._id}.pdf`
                                  document.body.appendChild(link)
                                  link.click()
                                  link.remove()
                                  window.URL.revokeObjectURL(url)
                                } catch (e) {
                                  toast.error(e.response?.data?.message || 'Failed to download')
                                }
                              }}
                              className="btn btn-outline btn-sm inline-flex items-center"
                            >
                              <Download className="h-4 w-4 mr-2" /> Invoice
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
                <p className="text-gray-600">Orders placed for your products will appear here.</p>
              </div>
            )}
          </div>
        </div>



        {/* Add/Edit Form Modal */}
        {(showAddForm || editingShoe) && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingShoe ? 'Edit Shoe' : 'Add New Shoe'}
                </h3>

                <form className="space-y-4" onSubmit={(e) => {
                  e.preventDefault();
                  if (!form.name || !form.brand || !form.description) {
                    toast.error('Please fill name, brand and description');
                    return;
                  }
                  if (!form.price || form.price <= 0) {
                    toast.error('Please provide a valid price');
                    return;
                  }
                  if (!form.category) {
                    toast.error('Please select a category');
                    return;
                  }
                  createShoeMutation.mutate();
                }}>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Shoe Name
                    </label>
                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input w-full" placeholder="Enter shoe name" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Brand
                    </label>
                    <input type="text" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} className="input w-full" placeholder="Enter brand name" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input w-full" placeholder="Enter product description" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price
                    </label>
                    <input type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} className="input w-full" placeholder="Enter price" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select className="input w-full" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                      <option value="">Select category</option>
                      <option value="sneakers">Sneakers</option>
                      <option value="formal">Formal</option>
                      <option value="casual">Casual</option>
                      <option value="sports">Sports</option>
                      <option value="boots">Boots</option>
                      <option value="sandals">Sandals</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                      <select className="input w-full" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                        <option value="unisex">Unisex</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                      <select className="input w-full" value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}>
                        <option value="new">New</option>
                        <option value="used">Used</option>
                        <option value="refurbished">Refurbished</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
                    <input type="file" accept="image/*" onChange={handleUploadImage} disabled={uploading} />
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {form.images.map(url => (
                        <img key={url} src={url} alt="img" className="w-12 h-12 rounded object-cover border" />
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false)
                        setEditingShoe(null)
                      }}
                      className="btn btn-outline"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      {editingShoe ? 'Update' : 'Add'} Shoe
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ShopDashboard
